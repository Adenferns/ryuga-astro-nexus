import { CodeScene } from "./CodeScene";
import { EcgScene, BusScene, LinkScene, PriceScene } from "./Charts";
import { ApertureScene, FieldScene, GcsScene, MeshScene, RadarScene } from "./Maps";
import { PcbScene } from "./PcbScene";
import { RocketScene } from "./RocketScene";
import { CodegenScene, LogStreamScene, SyncScene } from "./Terminals";
import { CadScene, PrintScene, SolderScene } from "./Workshop";

/** One signature animation per feature, each with its own pace and layout. */
const scenes = {
  pcb: PcbScene, rocket: RocketScene, code: CodeScene,
  logstream: LogStreamScene, sync: SyncScene, codegen: CodegenScene,
  ecg: EcgScene, price: PriceScene, link: LinkScene, bus: BusScene,
  field: FieldScene, gcs: GcsScene, mesh: MeshScene, radar: RadarScene, aperture: ApertureScene,
  solder: SolderScene, print: PrintScene, cad: CadScene,
};
export type SceneKind = keyof typeof scenes;

/** HTML scenes that draw their own window and want a little padding inside a frame. */
export const isTerminal = (k?: SceneKind) => k === "code" || k === "logstream" || k === "sync" || k === "codegen";

/** `still` renders a settled frame (reduced motion). `variant` picks a script for the terminal. */
export const Scene = ({ kind, still, variant }: { kind: SceneKind; still: boolean; variant?: string }) => {
  if (kind === "code") return <CodeScene still={still} variant={variant} />;
  if (kind === "pcb") return <PcbScene still={still} label={variant} />; // `variant` is the chip label here
  const S = scenes[kind] as (p: { still: boolean }) => JSX.Element;
  return <S still={still} />;
};
