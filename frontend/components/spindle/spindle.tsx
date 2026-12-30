"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import type { Slip } from "./scene";

export type { Slip };

const SpindleScene = dynamic(() => import("./scene"), { ssr: false });

/** Without WebGL the picture is left out; the page around it still works. */
class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Spindle({
  slips,
  className,
}: {
  slips: readonly Slip[];
  className?: string;
}) {
  const label =
    slips.length === 1
      ? "A spindle holding 1 finished task"
      : `A spindle holding ${slips.length} finished tasks`;

  return (
    <div role="img" aria-label={label} className={className}>
      <SceneBoundary>
        <SpindleScene slips={slips} />
      </SceneBoundary>
    </div>
  );
}
