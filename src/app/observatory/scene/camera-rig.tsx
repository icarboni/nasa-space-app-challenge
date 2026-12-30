import { useEffect, useRef, type ElementRef, type MutableRefObject } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { GetPlanetDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { displayOrbit, displayRadius, SUN_RADIUS } from "./layout";
import {
  CAMERA_DAMPING,
  clampDelta,
  dampFactor,
  easeInOutCubic,
  FOCUS_TIME_SCALE,
} from "./motion";
import type { Bodies, Phase, SceneClock } from "./types";

const INTRO_SECONDS = 4.2;
/** A late frame slows the opening for a moment instead of making it jump. */
const INTRO_MAX_STEP = 1 / 30;
const UP = new THREE.Vector3(0, 1, 0);
const JUPITER_ORBIT = displayOrbit(38.9);
const URANUS_ORBIT = displayOrbit(143.5);

const spherical = (out: THREE.Vector3, distance: number, elevation: number, azimuth: number) =>
  out.set(
    distance * Math.cos(elevation) * Math.sin(azimuth),
    distance * Math.sin(elevation),
    distance * Math.cos(elevation) * Math.cos(azimuth)
  );

/** Wide screens frame the outer planets; tall ones stay closer to the Sun. */
const homePose = (fov: number, aspect: number) => {
  const portrait = aspect < 0.8;
  const tangent = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const reach = portrait ? JUPITER_ORBIT : URANUS_ORBIT;
  return {
    distance: Math.max((reach * 1.04) / (tangent * aspect), reach * 2.25),
    elevation: portrait ? 0.82 : 0.46,
    azimuth: 0,
  };
};

interface CameraRigProps {
  bodies: Bodies;
  clock: MutableRefObject<SceneClock>;
  selected: GetPlanetDto | null;
  speed: number;
  phase: Phase;
  reducedMotion: boolean;
  onIntroEnd: () => void;
}

export function CameraRig({
  bodies,
  clock,
  selected,
  speed,
  phase,
  reducedMotion,
  onIntroEnd,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const controls = useRef<ElementRef<typeof OrbitControls>>(null);

  const rig = useRef({
    intro: 0,
    introSettled: false,
    placed: false,
    touched: false,
    gliding: false,
    framing: false,
    focus: new THREE.Vector3(),
    previous: new THREE.Vector3(),
    offset: new THREE.Vector3(),
    goal: new THREE.Vector3(),
    side: new THREE.Vector3(),
    view: new THREE.Vector2(),
  }).current;

  const aspect = size.width / size.height;
  const portrait = aspect < 0.8;

  // Choose where the camera should end up; the frame loop takes it there.
  useEffect(() => {
    if (phase !== "ready") return;
    const body = selected ? bodies.current.get(selected.name) : undefined;

    if (selected && body) {
      const radius = displayRadius(selected.scaledRadius);
      const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const spread = selected.name === "Saturn" ? 1.65 : 1;
      const distance = portrait
        ? (radius * spread) / (tangent * aspect * 0.74)
        : (radius * spread) / (tangent * 0.62);

      rig.focus.copy(body.position);
      rig.side.crossVectors(UP, rig.focus).normalize();
      if (rig.side.dot(camera.position) < rig.side.dot(rig.focus)) rig.side.negate();
      rig.offset
        .copy(rig.focus)
        .normalize()
        .multiplyScalar(-0.62)
        .addScaledVector(rig.side, 0.78)
        .addScaledVector(UP, selected.name === "Saturn" ? 0.3 : 0.14)
        .setLength(distance);
      // Lets the planet turn its best side to where the camera will be.
      body.userData.view = rig.offset.clone();
    } else {
      const home = homePose(camera.fov, aspect);
      rig.focus.set(0, 0, 0);
      spherical(rig.offset, home.distance, home.elevation, home.azimuth);
    }
    rig.previous.copy(rig.focus);
    rig.gliding = rig.framing = true;
    rig.touched = false;
    // Resizing is handled below, without interrupting a view the user chose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.name, phase, portrait]);

  useEffect(() => {
    if (phase !== "ready" || selected || rig.touched) return;
    const home = homePose(camera.fov, aspect);
    spherical(rig.offset, home.distance, home.elevation, home.azimuth);
    rig.gliding = rig.framing = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect]);

  useFrame((_, rawDelta) => {
    const delta = clampDelta(rawDelta);
    const orbit = controls.current;
    if (!orbit) return;

    const rate = selected ? speed * FOCUS_TIME_SCALE : speed;
    clock.current.rate += (rate - clock.current.rate) * dampFactor(5, delta);
    if (speed === 0 && clock.current.rate < 0.02) clock.current.rate = 0;

    // Off-centre framing: shifts the picture without distorting it.
    const shiftX = selected && !portrait ? -size.width * 0.19 : 0;
    const shiftY = !selected
      ? phase !== "ready" ? 0 : size.height * (portrait ? 0.03 : 0.045)
      : portrait ? size.height * 0.24 : size.height * 0.03;
    const shift = reducedMotion ? 1 : dampFactor(CAMERA_DAMPING, delta);
    rig.view.x += (shiftX - rig.view.x) * shift;
    rig.view.y += (shiftY - rig.view.y) * shift;
    camera.setViewOffset(size.width, size.height, rig.view.x, rig.view.y, size.width, size.height);

    if (phase !== "ready") {
      if (phase === "intro") rig.intro = Math.min(1, rig.intro + Math.min(delta, INTRO_MAX_STEP) / INTRO_SECONDS);
      const t = easeInOutCubic(rig.intro);
      const home = homePose(camera.fov, aspect);
      const start = portrait ? 25 : 19.5;
      spherical(
        camera.position,
        start * Math.pow(home.distance / start, t),
        THREE.MathUtils.lerp(0.08, home.elevation, t),
        THREE.MathUtils.lerp(-1.15, home.azimuth, t)
      );
      orbit.target.set(0, SUN_RADIUS * 1.25 * (1 - t), 0);
      camera.lookAt(orbit.target);
      rig.placed = true;
      if (rig.intro === 1 && !rig.introSettled) {
        rig.introSettled = true;
        onIntroEnd();
      }
      return;
    }

    const body = selected ? bodies.current.get(selected.name) : undefined;
    if (body) {
      // Travel with the planet, turning with it so the lit side stays in view.
      rig.focus.copy(body.position);
      const turn =
        Math.atan2(-rig.focus.z, rig.focus.x) - Math.atan2(-rig.previous.z, rig.previous.x);
      camera.position.applyAxisAngle(UP, turn);
      orbit.target.applyAxisAngle(UP, turn);
      rig.offset.applyAxisAngle(UP, turn);
      rig.previous.applyAxisAngle(UP, turn);
      rig.goal.subVectors(rig.focus, rig.previous);
      camera.position.add(rig.goal);
      orbit.target.add(rig.goal);
      rig.previous.copy(rig.focus);
    }

    if (rig.gliding) {
      const step = reducedMotion ? 1 : dampFactor(CAMERA_DAMPING, delta);
      orbit.minDistance = 0.1;
      orbit.target.lerp(rig.focus, step);
      if (rig.framing) {
        rig.goal.addVectors(rig.focus, rig.offset);
        camera.position.lerp(rig.goal, step);
        // Never fly through the Sun on the way to a planet behind it.
        const clearance = SUN_RADIUS * 1.35;
        if (camera.position.length() < clearance) camera.position.setLength(clearance);
      }
      const tolerance = rig.offset.length() * 0.002;
      const arrived =
        orbit.target.distanceTo(rig.focus) < tolerance &&
        (!rig.framing || camera.position.distanceTo(rig.goal) < tolerance);
      if (arrived) {
        orbit.target.copy(rig.focus);
        orbit.minDistance = selected
          ? displayRadius(selected.scaledRadius) * 1.6
          : SUN_RADIUS * 1.8;
        rig.gliding = false;
      }
    }
    camera.lookAt(orbit.target);
  });

  return (
    <OrbitControls
      ref={controls}
      enabled={phase === "ready"}
      enablePan={false}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI * 0.86}
      maxDistance={420}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      onStart={() => {
        // The user takes over the camera; only the focus point keeps easing in.
        rig.framing = false;
        rig.touched = true;
      }}
    />
  );
}
