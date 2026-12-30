"use client";

import { Pause, Play, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import type { Layers } from "./scene/types";

export const MAX_SPEED = 20;

const LAYERS: { key: keyof Layers; label: string }[] = [
  { key: "orbits", label: "Orbits" },
  { key: "planets", label: "Planets" },
  { key: "moons", label: "Moons" },
  { key: "dwarfs", label: "Dwarf planets" },
];

interface ControlBarProps {
  speed: number;
  playing: boolean;
  layers: Layers;
  onSpeedChange: (speed: number) => void;
  onPlayingChange: (playing: boolean) => void;
  onLayersChange: (layers: Layers) => void;
}

function SpeedSlider({ speed, onSpeedChange }: Pick<ControlBarProps, "speed" | "onSpeedChange">) {
  return (
    <Slider
      aria-label="Orbit speed"
      valueText={`${speed} of ${MAX_SPEED}`}
      min={1}
      max={MAX_SPEED}
      step={1}
      value={[speed]}
      onValueChange={([value]) => onSpeedChange(value)}
    />
  );
}

function LayerToggles({ layers, onLayersChange }: Pick<ControlBarProps, "layers" | "onLayersChange">) {
  return LAYERS.map(({ key, label }) => (
    <Toggle
      key={key}
      variant="indicator"
      pressed={layers[key]}
      onPressedChange={(pressed) => onLayersChange({ ...layers, [key]: pressed })}
    >
      {label}
    </Toggle>
  ));
}

export function ControlBar(props: ControlBarProps) {
  const { playing, onPlayingChange } = props;
  return (
    <div role="group" aria-label="View controls" className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label={playing ? "Pause orbits" : "Play orbits"}
        onClick={() => onPlayingChange(!playing)}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
      <div className="hidden items-center lg:flex">
        <div className="mx-3 w-28">
          <SpeedSlider {...props} />
        </div>
        <LayerToggles {...props} />
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="View settings" className="lg:hidden">
            <SlidersHorizontal />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64">
          <p className="text-sm font-medium">Orbit speed</p>
          <SpeedSlider {...props} />
          <p className="mt-2 text-sm font-medium">Show</p>
          <div className="-mx-2.5 grid justify-items-start">
            <LayerToggles {...props} />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
