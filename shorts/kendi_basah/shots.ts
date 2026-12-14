// Kendi Basah · SHOTS: the camera of every shot as a PURE function of the frame (no three.js). The scene and checks.ts read the same table.
// World metres. Frames come from words_id.json (f = s × 30). Block 1 = panels 1-4 (f0-580).
import { HERO_AT, KENDI, CHEST, TRADER1_AT, MERCHANT_AT, STALLS_BG, type Shot } from "./layout";

export type Hour = "afternoon" | "night" | "dawn";
export type ShotDef = { id: string; panel: number; f0: number; f1: number; hour: Hour; cam: (t: number, F: number) => Shot };
type V = [number, number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** slow drift from a to b over the shot (t = 0..1), with a gentle ease-out so it never stops dead */
const drift = (a: Shot, b: Shot) => (t: number): Shot => { const e = t * (1.15 - 0.15 * t); return { pos: L3(a.pos, b.pos, e), target: L3(a.target, b.target, e), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll, b.roll, e) }; };
const S = (pos: V, target: V, fov = 87.7, roll = 0): Shot => ({ pos, target, fov, roll });

const K = KENDI.at, C = CHEST.at, T1 = TRADER1_AT, M = MERCHANT_AT, H = HERO_AT, ST1 = STALLS_BG[0].at;
/** a push: over [a, a+16] frames the camera moves 18 % closer to its target, eases out over the rest (references/camera_and_cuts.md §2) */
const push = (base: (t: number, F: number) => Shot, a: number, amt = 0.18) => (t: number, F: number): Shot => {
  const s = base(t, F), k = ease((F - a) / 5) * (1 - 0.35 * ease((F - a - 5) / 12)) * amt;
  return { ...s, pos: L3(s.pos, s.target, k) }; };

export const SHOTS: ShotDef[] = [
  // ---- panel 1 (hook): face → macro of the wet kendi → the whole stall ----
  { id: "1a hero face", panel: 1, f0: 0, f1: 22, hour: "afternoon",
    cam: drift(S([H[0] + 0.15, 1.2, H[1] + 1.25], [H[0] + 0.05, 1.42, H[1]], 87.7), S([H[0] + 0.12, 1.22, H[1] + 0.95], [H[0] + 0.05, 1.42, H[1]], 87.7)) },
  { id: "1b kendi macro", panel: 1, f0: 23, f1: 85, hour: "afternoon",
    cam: drift(S([K[0] - 0.05, 0.62, K[1] + 0.95], [K[0], 0.55, K[1]], 100), S([K[0] + 0.12, 0.66, K[1] + 0.78], [K[0], 0.58, K[1]], 100)) },
  { id: "1c stall A full", panel: 1, f0: 86, f1: 145, hour: "afternoon",
    cam: drift(S([H[0] + 1.6, 1.05, H[1] + 2.6], [H[0] + 0.1, 0.95, H[1] - 0.4]), S([H[0] + 1.35, 1.02, H[1] + 2.3], [H[0] + 0.15, 0.95, H[1] - 0.4])) },
  // ---- panel 2 ("Kau tahu"): low wide lane, sliding sideways → macro of the wilted greens ----
  { id: "2a lane low", panel: 2, f0: 146, f1: 265, hour: "afternoon",
    // low, close on trader 1 fanning herself, the hot lane running away behind her
    cam: drift(S([T1[0] + 1.9, 0.75, T1[1] + 1.55], [T1[0] - 0.4, 1.15, T1[1] - 0.1], 95), S([T1[0] + 1.6, 0.78, T1[1] + 1.25], [T1[0] - 0.4, 1.15, T1[1] - 0.15], 95)) },
  { id: "2b wilted greens", panel: 2, f0: 266, f1: 315, hour: "afternoon",
    cam: push(drift(S([ST1[0] + 0.55, 1.25, ST1[1] + 0.55], [ST1[0] + 0.62, 0.8, ST1[1] - 0.4], 100), S([ST1[0] + 0.55, 1.2, ST1[1] + 0.45], [ST1[0] + 0.62, 0.8, ST1[1] - 0.4], 100)), 274, 0.12) },
  // ---- panel 3: the limp eggplant in the trader's hand, it flops and falls on "hari" ----
  { id: "3 eggplant", panel: 3, f0: 316, f1: 400, hour: "afternoon",
    cam: drift(S([T1[0] + 0.25, 1.05, T1[1] + 0.95], [T1[0] + 0.15, 0.95, T1[1]], 100), S([T1[0] + 0.22, 1.0, T1[1] + 0.8], [T1[0] + 0.15, 0.9, T1[1]], 100)) },
  // ---- panel 4: the rich merchant opens the ice chest (low camera, the chest looks grand) → macro of the ice ----
  { id: "4a chest opens", panel: 4, f0: 401, f1: 494, hour: "afternoon",
    cam: push(drift(S([C[0] - 0.35, 0.5, C[1] - 1.9], [C[0] + 0.75, 0.9, C[1] + 0.1], 87.7), S([C[0] - 0.25, 0.52, C[1] - 1.65], [C[0] + 0.7, 0.9, C[1] + 0.1], 87.7)), 463, 0.15) },
  { id: "4b ice macro", panel: 4, f0: 495, f1: 580, hour: "afternoon",
    cam: drift(S([C[0] + 0.05, 0.95, C[1] - 0.62], [C[0], 0.52, C[1] + 0.02], 100), S([C[0] + 0.02, 0.9, C[1] - 0.52], [C[0], 0.52, C[1] + 0.02], 100)) },
];
export const BLOCK1_END = 580;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F <= s.f1) ?? SHOTS[SHOTS.length - 1];
export const camAt = (F: number): Shot => { const s = shotAt(F); return s.cam((F - s.f0) / Math.max(1, s.f1 - s.f0), F); };
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
void M;
