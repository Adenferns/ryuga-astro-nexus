import { CodeScene } from "./CodeScene";
import { DroneScene } from "./DroneScene";
import { PcbScene } from "./PcbScene";
import { RocketScene } from "./RocketScene";

export type SceneKind = "pcb" | "drone" | "rocket" | "code";
const scenes = { pcb: PcbScene, drone: DroneScene, rocket: RocketScene, code: CodeScene };

/** The four signature animations. `still` renders a settled frame (reduced motion). */
export const Scene = ({ kind, still, variant }: { kind: SceneKind; still: boolean; variant?: string }) => {
  if (kind === "code") return <CodeScene still={still} variant={variant} />;
  const S = scenes[kind];
  return <S still={still} />;
};
