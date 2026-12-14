// Kendi Basah · THE ACTING: the pose of every character as a PURE function of the frame. Units: D, in the characters' group (= world m / D_SCALE).
// Each body turns towards the camera of the CURRENT shot, fixed for the whole shot (so planted feet never slide inside a shot).
// Block 1 (f0-580): the hero waters the kendi; trader 1 fans herself, then holds up a limp eggplant that falls; the merchant opens the ice chest.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, mix3, faceChange, talk, type Word } from "../../kit/character/motion";
import { HERO, MERCHANT, TRADER1, TRADER2 } from "./cast";
import { HERO_AT, MERCHANT_AT, TRADER1_AT, TRADER2_AT, KENDI, CHEST, INNER, m2D, D_SCALE } from "./layout";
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

// ---------- the night (panel 8) ----------
export const NIGHT: [number, number] = [854, 1089];
export const isNight = (F: number) => F >= NIGHT[0] && F <= NIGHT[1];
/** the KENDI's build state per frame (m): the small pot carried, lowered and seated (854-935), sand poured (991-1035), wet again by watering (1042-1080) */
export const POT_SEAT: [number, number] = [910, 935];
export const kendiState = (F: number) => {
  if (!isNight(F)) return { inner: 1 as number, carried: null as null | [number, number, number], sand: 1, wet: 1, veg: true };
  const k = KENDI.at, d = [HERO_AT[0] - k[0], HERO_AT[1] - k[1]], l = Math.hypot(d[0], d[1]);
  // positions of the pot's GROUP origin (its bottom sits INNER.base above it), in m
  const lift = (y: number) => y - INNER.base;
  const chest: [number, number, number] = [HERO_AT[0] - (d[0] / l) * 0.32, lift(0.5), HERO_AT[1] - (d[1] / l) * 0.32];        // held low in front of him
  const near: [number, number, number] = [k[0] + (d[0] / l) * 0.2, lift(KENDI.height + 0.04), k[1] + (d[1] / l) * 0.2];       // lifted, at the near edge of the mouth
  const over: [number, number, number] = [k[0], lift(KENDI.height + 0.03), k[1]];
  const seat: [number, number, number] = [k[0], 0, k[1]];
  const q1 = ramp(F, 890, 910), q2 = ramp(F, 910, 920), q3 = ramp(F, 920, POT_SEAT[1]);
  const carried = F < POT_SEAT[1] ? mix3(mix3(mix3(chest, near, q1), over, q2), seat, q3) as [number, number, number] : null;
  return { inner: F < POT_SEAT[1] ? -1 : 1, carried, sand: ramp(F, 993, 1035), wet: ramp(F, 1044, 1082), veg: false };
};

// ---------- HERO ----------
/** the gayung (m): where his hand holds it, how much it tilts (0-1), what it holds, and where it points (towards the kendi) */
export const gayungAt = (F: number) => {
  const k = KENDI.at, d = [HERO_AT[0] - k[0], HERO_AT[1] - k[1]], l = Math.hypot(d[0], d[1]), toKendi: [number, number] = [-d[0] / l, -d[1] / l];
  const cyc = (F % 64) / 64, lift = 0.5 + 0.5 * Math.cos(cyc * Math.PI * 2);
  const over = (o: number): [number, number, number] => [k[0] + (d[0] / l) * o + 0.03 * Math.sin(cyc * 6.28), KENDI.height + 0.2 + 0.07 * lift, k[1] + (d[1] / l) * o];
  const side: [number, number, number] = [HERO_AT[0] + 0.14 * toKendi[1] + 0.06 * toKendi[0], 0.66, HERO_AT[1] - 0.14 * toKendi[0] + 0.06 * toKendi[1]];   // hanging by his side
  const ground: [number, number, number] = [HERO_AT[0] - 0.45, 0.02, HERO_AT[1] + 0.25];   // set down behind him, out of the top-down shots
  const waterPour = Math.max(0, Math.sin(cyc * Math.PI * 2)) ** 0.7;
  if (F <= 628 || (F >= 1042 && F <= NIGHT[1]) || F > NIGHT[1]) return { hand: over(0.33), pour: waterPour, toKendi, load: "water" as const, held: true };
  if (F < 660) { const q = ramp(F, 629, 655); return { hand: mix3(over(0.33), side, q) as [number, number, number], pour: 0, toKendi, load: "water" as const, held: true }; }
  if (F < NIGHT[0]) return { hand: side, pour: 0, toKendi, load: "water" as const, held: true };
  if (F < 960) return { hand: ground, pour: 0, toKendi, load: "none" as const, held: false };
  if (F < 991) { const q = ramp(F, 962, 985); return { hand: mix3(side, over(0.3), q) as [number, number, number], pour: 0, toKendi, load: "sand" as const, held: true }; }
  // sand: an arc round the ring, tilted, until the sand is up
  const a = (F - 991) * 0.06; return { hand: [k[0] + (d[0] / l) * 0.3 + 0.06 * Math.sin(a), KENDI.height + 0.18, k[1] + (d[1] / l) * 0.3 + 0.04 * Math.cos(a)] as [number, number, number], pour: F < 1036 ? 0.8 : 0, toKendi, load: "sand" as const, held: true };
};
export const HERO_SAD = 629;   // +3 f after the laugh starts (626)
export function heroPose(F: number): Pose3 {
  const at = D2(HERO_AT), turn = facing(HERO_AT, F, 0.45), g = gayungAt(F), ks = kendiState(F);
  const happy: Face = { ...HERO.face }, sad: Face = { eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.06 }, eyesY: -0.02 };
  const sly: Face = { eyes: "line", mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.1, height: 0.02 }, eyesY: 0.02 };
  const busy: Face = { eyes: "O", mouth: "line", brows: { ang: 0.05, height: 0.03 }, eyesY: 0.0 };
  let face = isNight(F) ? (F < 960 ? sly : busy) : F > NIGHT[1] ? happy : faceChange(happy, sad, ramp(F, HERO_SAD, HERO_SAD + 6));
  face = { ...face, blink: blinks(F, 1) };
  const c = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0);
  let handRAt: V3 | undefined = g.held ? M3(g.hand) : undefined, handLAt: V3 | undefined, lean: [number, number] = [0.04, 0.02], head: Pose3["head"] = { turn: -0.25, tilt: 0.06 + 0.03 * g.pour };
  if (!isNight(F) && F >= HERO_SAD) head = { turn: -0.3, tilt: 0.2 * ramp(F, HERO_SAD, HERO_SAD + 12) };
  if (ks.carried && F < 925) {   // both hands on the pot's body, on the side facing him (±0.75 rad), at 45 % of its height
    const p = ks.carried, yy = p[1] + INNER.base + INNER.height * 0.45, rr = INNER.radius(INNER.height * 0.45) + 0.03, toHero = Math.atan2(HERO_AT[0] - p[0], HERO_AT[1] - p[2]);
    const at2 = (s: number): V3 => M3([p[0] + rr * Math.sin(toHero + s * 0.75), yy, p[2] + rr * Math.cos(toHero + s * 0.75)]);
    handRAt = at2(1); handLAt = at2(-1);
    const look = F < 888 ? 0.45 * Math.sin((F - NIGHT[0]) * 0.09) : -0.15;   // sneaking: looks left and right, then down at the kendi
    head = { turn: look, tilt: F < 888 ? 0.02 : 0.3 }; lean = [0.04 + 0.3 * ramp(F, 888, 912), 0.02];
  } else if (isNight(F) && F < 960) { head = { turn: -0.15, tilt: 0.3 }; lean = [0.3 * (1 - ramp(F, 925, 945)) + 0.04, 0.02]; }
  return stance({ at, turn, weight: 1, open: 0.04, lean, head, handR: [0.5, 0.42, 0.2], handL: [-0.5, 0.38, 0.12], handRAt, handLAt, face });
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
  const chain = ramp(F, 770, 776) * (1 - ramp(F, 850, 853));
  if (chain > 0.5) face = { ...laughFace, mouthOpen: 0.6 + 0.3 * Math.abs(Math.sin(F * 0.7 + 1)) };
  return stance({ at, turn, weight: 1, lean: [0.1 * chain, -0.02], head: { turn: 0.1, tilt: fan.on ? 0.05 * fan.k : -0.08 * egg.droop }, handR: [0.5, 0.4, 0.15], handL: [-0.48, 0.4, 0.15],
    handRAt: chain > 0.01 ? mix3(handRAt, pointAt(TRADER1_AT, 0.55, 1.15), chain) : handRAt, face });
}

// ---------- MERCHANT: smug by the ice chest; lifts the lid on "peti" (f455-472), then spreads his arms ----------
export const LID_OPEN: [number, number] = [455, 472];
export const lidAngle = (F: number) => mix(0, CHEST.lid, ramp(F, LID_OPEN[0], LID_OPEN[1]));
/** the lid's front edge (m) where his hand lifts it (the chest is turned 180°: hinge at +z, front edge towards −z), on his side (+x) */
export const lidEdge = (F: number): [number, number, number] => { const a = lidAngle(F), d = CHEST.d;
  return [CHEST.at[0] + CHEST.w / 2 - 0.03, CHEST.h + 0.07 + Math.sin(a) * d, CHEST.at[1] + d / 2 - Math.cos(a) * d]; };
export const LAUGH: [number, number] = [626, 853];
export const POINT_F = 677;
/** "Kendimu bocor, Kawan!" said by the merchant (the narrator's voice; his mouth follows the words) */
const LINE: Word[] = [{ t: "kendimu", f0: 677, f1: 688 }, { t: "bocor", f0: 689, f1: 703 }, { t: "kawan", f0: 704, f1: 712 }];
const laughFace: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: -0.15, height: 0.06 }, eyesY: 0.04 };
/** a point at chest height in the direction of the kendi, at arm's length from the body (m → D) */
const pointAt = (from: [number, number], reach = 0.55, y = 1.15): V3 => { const k = KENDI.at, d = [k[0] - from[0], k[1] - from[1]], l = Math.hypot(d[0], d[1]); return M3([from[0] + (d[0] / l) * reach, y, from[1] + (d[1] / l) * reach]); };
export function merchantPose(F: number): Pose3 {
  const at = D2(MERCHANT_AT), turn = facing(MERCHANT_AT, F, -0.35);
  const onLid = F >= 440 && F < LID_OPEN[1] + 4, spread = ramp(F, LID_OPEN[1] + 4, LID_OPEN[1] + 14) * (1 - ramp(F, 575, 590));
  const base: Face = { ...MERCHANT.face, blink: blinks(F, 3) };
  const proud: Face = { eyes: "moon", lid: 0.5, mouth: "teeth", mouthTilt: -0.05, brows: { ang: -0.2, height: 0.04 }, eyesY: 0.035 };
  let face = faceChange(base, proud, ramp(F, LID_OPEN[1] + 2, LID_OPEN[1] + 10) * (1 - ramp(F, 578, 590)));
  let handR = mix3([0.45, 0.62, 0.42], [0.95, 1.15, 0.35], spread), handL = mix3([-0.45, 0.62, 0.42], [-0.95, 1.15, 0.35], spread);
  let lean: [number, number] = [0, -0.05 - 0.04 * spread], head: Pose3["head"] = { turn: 0.1, tilt: -0.06 - 0.05 * spread }, handRAt: V3 | undefined;
  if (F >= 581 && F < LAUGH[0]) { head = { turn: 0.35, tilt: 0.04 }; face = { ...base, eyes: "moon", lid: 0.35, brows: { ang: 0.05, height: 0.06 } }; handR = [0.55, 0.35, -0.05]; handL = [-0.55, 0.35, -0.05]; }   // looks over at the wet kendi, hands on hips
  if (F >= LAUGH[0] && F <= LAUGH[1]) {
    const shake = Math.sin((F - LAUGH[0]) * 0.9), bend = F < POINT_F ? 0.22 + 0.06 * shake : 0.08 + 0.03 * shake;
    lean = [bend, 0]; head = { turn: 0.15, tilt: -0.1 + 0.08 * shake };
    face = { ...laughFace, mouthOpen: 0.7 + 0.25 * Math.abs(shake), blink: 0 };
    handR = [0.28, 0.42, 0.45]; handL = [-0.28, 0.42, 0.45];                    // hands on the belly
    if (F >= POINT_F) {                                                          // points at the kendi, saying the line
      handRAt = pointAt(MERCHANT_AT, 0.55, 1.02); const t = talk(F, LINE);
      if (t.talking) face = { ...face, eyes: "moon", lid: 0.3, mouth: "talk", talk: t.mouth };
    }
  }
  return stance({ at, turn, weight: -1, open: 0.1, lean, head, handR, handL, handRAt, handLAt: onLid ? M3(lidEdge(F)) : undefined, face });
}

// ---------- TRADER 2: idle, then leans in to admire the ice (+4 f after the lid) ----------
export function trader2Pose(F: number): Pose3 {
  const at = D2(TRADER2_AT), turn = facing(TRADER2_AT, F, -0.2), wow = ramp(F, LID_OPEN[1] + 4, LID_OPEN[1] + 12);
  const face = faceChange({ ...TRADER2.face, blink: blinks(F, 4) }, { eyes: "O", mouth: "o", mouthOpen: 0.7, brows: { ang: 0.1, height: 0.08 }, eyesY: 0.0 }, wow);
  const chain = ramp(F, 763, 769) * (1 - ramp(F, 850, 853));   // joins the mockery: points and laughs (+4 f after "seluruh")
  const f2 = chain > 0.5 ? { ...laughFace, mouthOpen: 0.6 + 0.3 * Math.abs(Math.sin(F * 0.8)) } : face;
  return stance({ at, turn, weight: -1, lean: [0.06 * wow * (1 - ramp(F, 575, 590)) + 0.12 * chain, 0], head: { turn: 0.25 * wow, tilt: 0.05 * wow }, handR: [0.5, 0.36 + 0.2 * wow, 0.1 + 0.2 * wow], handL: [-0.5, 0.36, 0.1],
    handRAt: chain > 0.01 ? mix3(local(local([at[0], 1.21, at[1]], turn, -0.1, 0, 0), turn, 0.5, 0.36, 0.1), pointAt(TRADER2_AT, 0.55, 1.15), chain) : undefined, face: f2 });
}

/** who is on set at frame F (at night only the hero) */
export const POSES = [
  { id: "hero", pose: heroPose, style: HERO.style, on: (_F: number) => true }, { id: "merchant", pose: merchantPose, style: MERCHANT.style, on: (F: number) => !isNight(F) },
  { id: "trader1", pose: trader1Pose, style: TRADER1.style, on: (F: number) => !isNight(F) }, { id: "trader2", pose: trader2Pose, style: TRADER2.style, on: (F: number) => !isNight(F) },
];
