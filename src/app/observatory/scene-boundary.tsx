"use client";

import { Component, type ReactNode } from "react";

interface SceneBoundaryProps {
  onError: (error: unknown) => void;
  children: ReactNode;
}

/** Reports a scene error to its parent, which decides what to show instead. */
export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("The 3D scene failed:", error);
    this.props.onError(error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
