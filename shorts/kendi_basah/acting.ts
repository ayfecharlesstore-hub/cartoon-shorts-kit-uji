// Kendi Basah · THE ACTING (set-still version): resting poses as PURE functions of the frame. Units: D, ground-group space.
// For the set still every character stands on its mark, weight on one leg, its body turned towards the camera of that view.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { HERO, MERCHANT, TRADER1, TRADER2 } from "./cast";
import { HERO_AT, MERCHANT_AT, TRADER1_AT, TRADER2_AT, viewCam, m2D, D_SCALE } from "./layout";

export const HAND_R = 0.08 * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

type Stance = { at: [number, number]; turn: number; /** head.turn here = offset from the body turn */ weight?: 1 | -1; open?: number; lean?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; face: Face };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  // the kit's head.turn is an ABSOLUTE yaw: here the stance takes it relative to the body
  return { hips: c, turn: g, lean: o.lean, head: o.head ? { ...o.head, turn: g + (o.head.turn ?? 0) } : undefined, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: dl(g, 1, -0.2, -0.3), elbowPoleL: dl(g, -1, -0.2, -0.3), face: o.face };
}
/** body turned towards the camera of view F (each view is its own shot), plus an offset so it reads three-quarter */
const facing = (at: [number, number], F: number, off: number) => { const c = viewCam(F).pos; return towards(D2(at), [m2D(c[0]), m2D(c[2])]) + off; };

export const heroPose = (F: number): Pose3 => stance({ at: D2(HERO_AT), turn: facing(HERO_AT, F, 0.35), weight: 1, open: 0.05,
  handR: [0.5, 0.42, 0.2], handL: [-0.5, 0.36, 0.12], head: { turn: -0.15, tilt: 0.04 }, face: { ...HERO.face, blink: blinkAt(F, []) } });
export const merchantPose = (F: number): Pose3 => stance({ at: D2(MERCHANT_AT), turn: facing(MERCHANT_AT, F, -0.3), weight: -1, open: 0.1, lean: [0, -0.05],
  handR: [0.45, 0.62, 0.42], handL: [-0.45, 0.62, 0.42], head: { turn: 0.12, tilt: -0.06 }, face: MERCHANT.face });
export const trader1Pose = (F: number): Pose3 => stance({ at: D2(TRADER1_AT), turn: facing(TRADER1_AT, F, 0.2), weight: 1, handR: [0.48, 0.4, 0.15], handL: [-0.48, 0.4, 0.15], face: TRADER1.face });
export const trader2Pose = (F: number): Pose3 => stance({ at: D2(TRADER2_AT), turn: facing(TRADER2_AT, F, -0.2), weight: -1, handR: [0.5, 0.36, 0.1], handL: [-0.5, 0.36, 0.1], face: TRADER2.face });

export const POSES = [
  { id: "hero", pose: heroPose, style: HERO.style }, { id: "merchant", pose: merchantPose, style: MERCHANT.style },
  { id: "trader1", pose: trader1Pose, style: TRADER1.style }, { id: "trader2", pose: trader2Pose, style: TRADER2.style },
];
