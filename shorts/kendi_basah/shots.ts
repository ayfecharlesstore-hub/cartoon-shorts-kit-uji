// Kendi Basah · SHOTS: the camera of every shot as a PURE function of the frame (no three.js). The scene and checks.ts read the same table.
// World metres. Frames come from words_id.json (f = s × 30). Block 1 = panels 1-4 (f0-580).
import { HERO_AT, KENDI, CHEST, TRADER1_AT, MERCHANT_AT, MERCHANT_END_AT, STALLS_BG, type Shot } from "./layout";

export type Hour = "afternoon" | "night" | "dawn";
export type ShotDef = { id: string; panel: number; f0: number; f1: number; hour: Hour; cam: (t: number, F: number) => Shot };
type V = [number, number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** slow drift from a to b over the shot (t = 0..1), with a gentle ease-out so it never stops dead */
const drift = (a: Shot, b: Shot) => (t: number): Shot => { const e = t * (1.15 - 0.15 * t); return { pos: L3(a.pos, b.pos, e), target: L3(a.target, b.target, e), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll, b.roll, e) }; };
const S = (pos: V, target: V, fov = 87.7, roll = 0): Shot => ({ pos, target, fov, roll });

const ME = MERCHANT_END_AT, K = KENDI.at, C = CHEST.at, T1 = TRADER1_AT, M = MERCHANT_AT, H = HERO_AT, ST1 = STALLS_BG[0].at;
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
    cam: drift(S([T1[0] + 1.35, 0.8, T1[1] + 1.15], [T1[0] - 0.5, 1.2, T1[1] - 0.15], 95), S([T1[0] + 1.15, 0.82, T1[1] + 0.95], [T1[0] - 0.5, 1.2, T1[1] - 0.2], 95)) },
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
  // ---- panel 5: over the merchant's shoulder at the wet kendi → he laughs, bent double ----
  { id: "5a over shoulder", panel: 5, f0: 581, f1: 625, hour: "afternoon",
    cam: drift(S([M[0] + 0.45, 1.5, M[1] + 0.6], [K[0] - 0.2, 0.85, K[1]], 87.7), S([M[0] + 0.4, 1.48, M[1] + 0.45], [K[0] - 0.2, 0.85, K[1]], 87.7)) },
  { id: "5b laugh", panel: 5, f0: 626, f1: 676, hour: "afternoon",
    cam: push(drift(S([M[0] - 0.55, 1.05, M[1] - 1.45], [M[0], 1.15, M[1]], 87.7), S([M[0] - 0.5, 1.07, M[1] - 1.3], [M[0], 1.15, M[1]], 87.7)), 626, 0.12) },
  // ---- panel 6: "Kendimu bocor, Kawan!" close, a fast push on "bocor" ----
  // from the kendi's side of the lane, low: he points straight at us (at the kendi)
  { id: "6 point", panel: 6, f0: 677, f1: 735, hour: "afternoon",
    cam: push(drift(S([M[0] + 0.55, 1.0, M[1] - 1.25], [M[0] - 0.05, 1.35, M[1]], 87.7), S([M[0] + 0.5, 1.02, M[1] - 1.12], [M[0] - 0.05, 1.35, M[1]], 87.7)), 689, 0.2) },
  // ---- panel 7: wide lane, everyone points (a chain), the hero small and sad by his kendi; pulling back ----
  { id: "7 chain", panel: 7, f0: 736, f1: 853, hour: "afternoon",
    cam: drift(S([3.7, 1.35, 0.15], [-1.4, 1.0, -0.25], 95), S([4.3, 1.5, 0.2], [-1.4, 1.0, -0.25], 95)) },
  // ---- panel 8 (night, after a dip): he brings the small pot, lowers it in (top-down), pours the sand, waters it until it is dark ----
  { id: "8a night pot", panel: 8, f0: 854, f1: 916, hour: "night",
    cam: drift(S([H[0] + 1.35, 1.15, H[1] + 1.7], [H[0] + 0.25, 0.95, H[1] - 0.25]), S([H[0] + 1.15, 1.12, H[1] + 1.45], [H[0] + 0.3, 0.95, H[1] - 0.3])) },
  // low across the lip from the far side: the small pot sinks into the mouth, his face behind it lit by the lamp
  { id: "8b pot in", panel: 8, f0: 917, f1: 990, hour: "night",
    cam: drift(S([K[0] + 0.55, 1.18, K[1] - 0.6], [K[0] - 0.15, 0.98, K[1] + 0.15], 100), S([K[0] + 0.48, 1.16, K[1] - 0.52], [K[0] - 0.15, 0.98, K[1] + 0.15], 100)) },
  // top-down from the far side (he stands upright now): the sand stream fills the ring round the small pot
  { id: "8c sand (top)", panel: 8, f0: 991, f1: 1041, hour: "night",
    cam: drift(S([K[0] + 0.3, 1.95, K[1] - 0.28], [K[0] - 0.02, 0.6, K[1] + 0.02], 100), S([K[0] + 0.26, 1.85, K[1] - 0.24], [K[0] - 0.02, 0.6, K[1] + 0.02], 100)) },
  { id: "8d water", panel: 8, f0: 1042, f1: 1089, hour: "night",
    cam: drift(S([H[0] + 1.45, 1.05, H[1] + 1.85], [H[0] + 0.3, 0.85, H[1] - 0.3]), S([H[0] + 1.25, 1.05, H[1] + 1.6], [H[0] + 0.3, 0.85, H[1] - 0.3])) },
  // ======== BLOCK 3: panels 9-11 (morning after a dip; mockery; the false alarm) ========
  { id: "9 sweating wall", panel: 9, f0: 1090, f1: 1209, hour: "afternoon",
    cam: push(drift(S([K[0] + 0.25, 0.5, K[1] + 0.72], [K[0], 0.48, K[1]], 100), S([K[0] + 0.18, 0.48, K[1] + 0.6], [K[0], 0.46, K[1]], 100)), 1144, 0.1) },
  { id: "10a they laugh", panel: 10, f0: 1210, f1: 1266, hour: "afternoon",
    cam: drift(S([-1.6, 1.25, -0.5], [1.0, 1.1, 1.0], 95), S([-1.35, 1.25, -0.45], [1.0, 1.1, 1.0], 95)) },
  { id: "10b tomatoes", panel: 10, f0: 1267, f1: 1322, hour: "afternoon",
    cam: drift(S([-0.45, 1.2, -2.75], [-0.62, 0.8, -3.28], 100), S([-0.48, 1.14, -2.82], [-0.62, 0.8, -3.28], 100)) },
  { id: "11 nothing", panel: 11, f0: 1323, f1: 1378, hour: "afternoon",
    cam: drift(S([H[0] + 1.25, 1.1, H[1] + 2.0], [H[0] + 0.25, 1.0, H[1] - 0.3]), S([H[0] + 1.2, 1.1, H[1] + 1.88], [H[0] + 0.25, 1.0, H[1] - 0.3])) },
  // ======== BLOCK 4: panels 12-14 (day 3: the ice melts and floods; day 10: fresh tomatoes; the question) ========
  { id: "12a ice melts", panel: 12, f0: 1379, f1: 1486, hour: "afternoon",
    cam: drift(S([C[0] + 0.1, 1.0, C[1] - 0.6], [C[0], 0.45, C[1] + 0.02], 100), S([C[0] + 0.06, 0.92, C[1] - 0.5], [C[0], 0.45, C[1] + 0.02], 100)) },
  { id: "12b flood", panel: 12, f0: 1487, f1: 1534, hour: "afternoon",
    cam: drift(S([C[0] - 0.6, 0.32, C[1] - 1.75], [C[0] + 0.55, 0.75, C[1] + 0.1], 95), S([C[0] - 0.5, 0.34, C[1] - 1.55], [C[0] + 0.55, 0.75, C[1] + 0.1], 95)) },
  { id: "12c floating", panel: 12, f0: 1535, f1: 1568, hour: "afternoon",
    cam: drift(S([C[0] - 0.25, 0.95, C[1] - 0.5], [C[0] - 0.1, 0.5, C[1]], 100), S([C[0] - 0.22, 0.9, C[1] - 0.44], [C[0] - 0.1, 0.5, C[1]], 100)) },
  { id: "13a lifts a tomato", panel: 13, f0: 1569, f1: 1631, hour: "afternoon",
    cam: push(drift(S([H[0] + 1.0, 1.12, H[1] + 1.45], [H[0] + 0.25, 1.05, H[1] - 0.2]), S([H[0] + 0.9, 1.12, H[1] + 1.3], [H[0] + 0.25, 1.05, H[1] - 0.2])), 1605, 0.12) },
  { id: "13b fresh tomato", panel: 13, f0: 1632, f1: 1713, hour: "afternoon",
    cam: push(drift(S([H[0] + 0.15, 1.15, H[1] + 0.85], [H[0] - 0.05, 1.12, H[1] + 0.25], 100), S([H[0] + 0.12, 1.14, H[1] + 0.75], [H[0] - 0.05, 1.12, H[1] + 0.25], 100)), 1675, 0.15) },
  { id: "14 why", panel: 14, f0: 1714, f1: 1788, hour: "afternoon",
    cam: push(drift(S([M[0] - 0.6, 1.1, M[1] - 1.35], [M[0], 1.3, M[1]], 87.7), S([M[0] - 0.55, 1.12, M[1] - 1.2], [M[0], 1.3, M[1]], 87.7)), 1730, 0.12) },
  // ======== BLOCK 5: panels 15-18 (the mechanism: the cut-away kendi; the simile; inside the cool pot) ========
  { id: "15a cutaway", panel: 15, f0: 1789, f1: 1836, hour: "afternoon",
    cam: drift(S([K[0] + 0.05, 0.62, K[1] + 1.55], [K[0], 0.5, K[1]], 87.7), S([K[0] + 0.05, 0.6, K[1] + 1.35], [K[0], 0.5, K[1]], 87.7)) },
  { id: "15b pores", panel: 15, f0: 1837, f1: 1921, hour: "afternoon",
    cam: drift(S([K[0] + 0.3, 0.55, K[1] + 0.62], [K[0] + 0.3, 0.5, K[1]], 87.7), S([K[0] + 0.33, 0.53, K[1] + 0.5], [K[0] + 0.33, 0.5, K[1]], 87.7)) },
  { id: "16 evaporation", panel: 16, f0: 1922, f1: 2045, hour: "afternoon",
    cam: drift(S([K[0] + 0.75, 0.68, K[1] + 0.95], [K[0] + 0.45, 0.55, K[1]], 95), S([K[0] + 0.95, 0.7, K[1] + 0.85], [K[0] + 0.5, 0.56, K[1]], 95)) },
  { id: "17a heat out", panel: 17, f0: 2046, f1: 2123, hour: "afternoon",
    cam: drift(S([K[0] + 0.05, 0.6, K[1] + 1.25], [K[0], 0.5, K[1]], 87.7), S([K[0] + 0.05, 0.58, K[1] + 1.1], [K[0], 0.5, K[1]], 87.7)) },
  { id: "17b sweat", panel: 17, f0: 2124, f1: 2216, hour: "afternoon",
    cam: drift(S([H[0] + 0.35, 1.2, H[1] + 1.3], [H[0] + 0.05, 1.3, H[1]], 87.7), S([H[0] + 0.3, 1.2, H[1] + 1.15], [H[0] + 0.05, 1.3, H[1]], 87.7)) },
  { id: "18 cool inside", panel: 18, f0: 2217, f1: 2353, hour: "afternoon",
    cam: drift(S([K[0] + 0.25, 1.75, K[1] - 0.2], [K[0] - 0.02, 0.55, K[1] + 0.02], 100), S([K[0] + 0.2, 1.62, K[1] - 0.16], [K[0] - 0.02, 0.55, K[1] + 0.02], 100)) },
  // ======== BLOCK 6: panels 19-21 (day 27: the lid; the queue; the merchant at dawn with a borrowed kendi) ========
  { id: "19a day 27", panel: 19, f0: 2354, f1: 2485, hour: "afternoon",
    cam: push(drift(S([H[0] + 1.15, 1.1, H[1] + 1.6], [H[0] + 0.3, 1.0, H[1] - 0.25]), S([H[0] + 1.08, 1.1, H[1] + 1.5], [H[0] + 0.3, 1.0, H[1] - 0.25])), 2420, 0.12) },
  { id: "19b shining", panel: 19, f0: 2486, f1: 2527, hour: "afternoon",
    cam: push(drift(S([H[0] + 0.2, 1.3, H[1] + 0.85], [H[0] + 0.02, 1.32, H[1] + 0.25], 100), S([H[0] + 0.18, 1.3, H[1] + 0.78], [H[0] + 0.02, 1.32, H[1] + 0.25], 100)), 2486, 0.15) },
  { id: "20 the queue", panel: 20, f0: 2528, f1: 2621, hour: "afternoon",
    cam: (t) => { const e = ease(t); return { pos: [2.6 - 0.6 * e, 2.6 + 3.2 * e, 1.6 + 0.6 * e], target: [-3.8, 0.2, -0.6], fov: 100, roll: 0 }; } },
  { id: "21 borrowed kendi", panel: 21, f0: 2622, f1: 2728, hour: "dawn",
    cam: drift(S([ME[0] - 0.25, 1.2, ME[1] - 1.25], [ME[0] - 0.02, 1.3, ME[1]], 87.7), S([ME[0] - 0.22, 1.22, ME[1] - 0.98], [ME[0] - 0.02, 1.3, ME[1]], 87.7)) },
];
export const BLOCK1_END = 580;
export const BLOCK2: [number, number] = [581, 1089];
/** dips: short darkening between two shots that jump in time (panel 8 → night, panel 9 → morning) */
export const DIPS = [854, 1090, 2622];
export const BLOCKS: [number, number][] = [[0, 580], [581, 1089], [1090, 1378], [1379, 1788], [1789, 2353], [2354, 2728]];
export const END = 2728;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F <= s.f1) ?? SHOTS[SHOTS.length - 1];
export const camAt = (F: number): Shot => { const s = shotAt(F); return s.cam((F - s.f0) / Math.max(1, s.f1 - s.f0), F); };
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
