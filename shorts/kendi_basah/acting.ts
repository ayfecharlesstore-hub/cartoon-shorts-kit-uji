// Kendi Basah · THE ACTING: the pose of every character as a PURE function of the frame. Units: D, in the characters' group (= world m / D_SCALE).
// Each body turns towards the camera of the CURRENT shot, fixed for the whole shot (so planted feet never slide inside a shot).
// Block 1 (f0-580): the hero waters the kendi; trader 1 fans herself, then holds up a limp eggplant that falls; the merchant opens the ice chest.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, mix3, faceChange } from "../../kit/character/motion";
import { HERO, MERCHANT, TRADER1, TRADER2 } from "./cast";
import { HERO_AT, MERCHANT_AT, TRADER1_AT, TRADER2_AT, KENDI, CHEST, m2D, D_SCALE } from "./layout";
import { shotAt } from "./shots";

export const HAND_R = 0.08 * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const M3 = (p: [number, number, number]): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];

type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; /** head.turn = offset from the body */ head?: Pose3["head"];
  handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; face: Face };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, head: o.head ? { ...o.head, turn: g + (o.head.turn ?? 0) } : undefined,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: dl(g, 1, -0.2, -0.3), elbowPoleL: dl(g, -1, -0.2, -0.3), face: o.face };
}
/** body turned towards the camera at the START of the current shot (+ an offset so it reads three-quarter) */
export const facing = (at: [number, number], F: number, off: number) => { const s = shotAt(F), c = s.cam(0, s.f0).pos; return towards(D2(at), [m2D(c[0]), m2D(c[2])]) + off; };
const blinks = (F: number, seed: number) => blinkAt(F, Array.from({ length: 30 }, (_, i) => 20 + i * 97 + ((i * 37 + seed * 53) % 41)));

// ---------- HERO: waters the kendi with the gayung (an arc over the mouth, tilting to pour) ----------
/** the gayung in the hero's right hand (m) and how much it tilts to pour (0-1) */
export const gayungAt = (F: number) => {
  const k = KENDI.at, cyc = (F % 64) / 64, pour = Math.max(0, Math.sin(cyc * Math.PI * 2)) ** 0.7, lift = 0.5 + 0.5 * Math.cos(cyc * Math.PI * 2);
  const d = [HERO_AT[0] - k[0], HERO_AT[1] - k[1]], l = Math.hypot(d[0], d[1]);
  const hand: [number, number, number] = [k[0] + (d[0] / l) * 0.33 + 0.03 * Math.sin(cyc * 6.28), KENDI.height + 0.2 + 0.07 * lift, k[1] + (d[1] / l) * 0.33];
  return { hand, pour, toKendi: [-d[0] / l, -d[1] / l] as [number, number] };
};
export function heroPose(F: number): Pose3 {
  const at = D2(HERO_AT), turn = facing(HERO_AT, F, 0.45), g = gayungAt(F);
  return stance({ at, turn, weight: 1, open: 0.04, lean: [0.04, 0.02], head: { turn: -0.25, tilt: 0.06 + 0.03 * g.pour },
    handR: [0.5, 0.42, 0.2], handL: [-0.5, 0.38, 0.12], handRAt: M3(g.hand), face: { ...HERO.face, blink: blinks(F, 1) } });
}

// ---------- TRADER 1: fans herself in the heat (until f315), then holds up a limp eggplant that flops and falls (f316-400) ----------
export const fanAt = (F: number) => ({ k: Math.sin(F * 0.55), on: F < 316 });
export const EGG_DROP = 367;
/** the eggplant in her hand (m) and its droop 0-1; after the drop it falls and lies on the ground */
export const eggplantAt = (F: number) => {
  const t = TRADER1_AT, up = ramp(F, 318, 330), droop = ramp(F, 336, 360), fall = Math.max(0, F - EGG_DROP) / 30;
  const hold: [number, number, number] = [t[0] + 0.24, 0.8 + 0.05 * up, t[1] + 0.26];   // out to her side at chest height, clear of the face
  const y = Math.max(0.05, hold[1] - 4.9 * fall * fall), k = Math.min(1, fall * 4);
  return { pos: [hold[0] + 0.05 * k, F > EGG_DROP ? y : hold[1], hold[2] + 0.06 * k] as [number, number, number], hold, droop, held: F >= 316 && F <= EGG_DROP, visible: F >= 316, spin: 2.2 * k };
};
export function trader1Pose(F: number): Pose3 {
  const at = D2(TRADER1_AT), turn = facing(TRADER1_AT, F, 0.2), fan = fanAt(F), egg = eggplantAt(F);
  const tired: Face = { ...TRADER1.face, eyes: "line", mouth: "wavy", brows: { ang: 0.12, height: 0.02 } };
  const sad: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.05 }, eyesY: 0.02 };
  let face = F < 316 ? tired : faceChange(tired, sad, ramp(F, EGG_DROP - 2, EGG_DROP + 6)); face = { ...face, blink: Math.max(face.blink ?? 0, blinks(F, 2)) };
  const c = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0);
  const rest = local(c, turn, 0.5, 0.36, 0.2), handRAt = fan.on ? local(c, turn, 0.42 + 0.08 * fan.k, 1.2, 0.42) : egg.held ? M3(egg.hold) : mix3(M3(egg.hold), rest, ramp(F, EGG_DROP + 4, EGG_DROP + 16));
  return stance({ at, turn, weight: 1, lean: [0, -0.02], head: { turn: 0.1, tilt: fan.on ? 0.05 * fan.k : -0.08 * egg.droop }, handR: [0.5, 0.4, 0.15], handL: [-0.48, 0.4, 0.15], handRAt, face });
}

// ---------- MERCHANT: smug by the ice chest; lifts the lid on "peti" (f455-472), then spreads his arms ----------
export const LID_OPEN: [number, number] = [455, 472];
export const lidAngle = (F: number) => mix(0, CHEST.lid, ramp(F, LID_OPEN[0], LID_OPEN[1]));
/** the lid's front edge (m) where his hand lifts it (the chest is turned 180°: hinge at +z, front edge towards −z), on his side (+x) */
export const lidEdge = (F: number): [number, number, number] => { const a = lidAngle(F), d = CHEST.d;
  return [CHEST.at[0] + CHEST.w / 2 - 0.03, CHEST.h + 0.07 + Math.sin(a) * d, CHEST.at[1] + d / 2 - Math.cos(a) * d]; };
export function merchantPose(F: number): Pose3 {
  const at = D2(MERCHANT_AT), turn = facing(MERCHANT_AT, F, -0.35);
  const onLid = F >= 440 && F < LID_OPEN[1] + 4, spread = ramp(F, LID_OPEN[1] + 4, LID_OPEN[1] + 14);
  const base: Face = { ...MERCHANT.face, blink: blinks(F, 3) };
  const proud: Face = { eyes: "moon", lid: 0.5, mouth: "teeth", mouthTilt: -0.05, brows: { ang: -0.2, height: 0.04 }, eyesY: 0.035 };
  const face = faceChange(base, proud, ramp(F, LID_OPEN[1] + 2, LID_OPEN[1] + 10));
  const handR = mix3([0.45, 0.62, 0.42], [0.95, 1.15, 0.35], spread), handL = mix3([-0.45, 0.62, 0.42], [-0.95, 1.15, 0.35], spread);
  return stance({ at, turn, weight: -1, open: 0.1, lean: [0, -0.05 - 0.04 * spread], head: { turn: 0.1, tilt: -0.06 - 0.05 * spread }, handR, handL,
    handLAt: onLid ? M3(lidEdge(F)) : undefined, face });
}

// ---------- TRADER 2: idle, then leans in to admire the ice (+4 f after the lid) ----------
export function trader2Pose(F: number): Pose3 {
  const at = D2(TRADER2_AT), turn = facing(TRADER2_AT, F, -0.2), wow = ramp(F, LID_OPEN[1] + 4, LID_OPEN[1] + 12);
  const face = faceChange({ ...TRADER2.face, blink: blinks(F, 4) }, { eyes: "O", mouth: "o", mouthOpen: 0.7, brows: { ang: 0.1, height: 0.08 }, eyesY: 0.0 }, wow);
  return stance({ at, turn, weight: -1, lean: [0.06 * wow, 0], head: { turn: 0.25 * wow, tilt: 0.05 * wow }, handR: [0.5, 0.36 + 0.2 * wow, 0.1 + 0.2 * wow], handL: [-0.5, 0.36, 0.1], face });
}

export const POSES = [
  { id: "hero", pose: heroPose, style: HERO.style }, { id: "merchant", pose: merchantPose, style: MERCHANT.style },
  { id: "trader1", pose: trader1Pose, style: TRADER1.style }, { id: "trader2", pose: trader2Pose, style: TRADER2.style },
];
