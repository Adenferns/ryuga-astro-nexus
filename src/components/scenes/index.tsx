import { CodeScene } from "./CodeScene";
import { DroneScene } from "./DroneScene";
import { PcbScene } from "./PcbScene";
import { RocketScene } from "./RocketScene";

export type SceneKind = "pcb" | "drone" | "rocket" | "code";
const scenes = { pcb: PcbScene, drone: DroneScene, rocket: RocketScene, code: CodeScene };

/** The four signature animations. `still` renders a settled frame (reduced motion). */
export const Scene = ({ kind, still }: { kind: SceneKind; still: boolean }) => {
  const S = scenes[kind];
  return <S still={still} />;
};
