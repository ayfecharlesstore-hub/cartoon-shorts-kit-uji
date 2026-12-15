// Kendi Basah · LAYOUT: every number about WHERE and WHEN (no three.js). The scene and checks.ts read the same numbers.
// Units: metres. Ground y = 0. The market lane runs along x; z = 0 is the middle of the lane.
// Stall A (hero, kendi) on the −z side facing +z; stall B (rich merchant, ice chest) on the +z side facing −z.

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the voice: public/voice/kendi_basah_id.wav = 90.95 s */
export const FRAMES = 2729;   // 0-2728
/** 1 D = 0.5 m (same as the kit example) */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- the lane ----------
export const LANE = { halfWidth: 2.3, length: 40 };

// ---------- stalls: centre of the table front edge, facing (rad around y; 0 = facing +z) ----------
export type StallSpec = { at: [number, number]; face: number; w: number; d: number; tableH: number; postH: number; cloth: [string, string]; sign?: string };
export const STALL_A: StallSpec = { at: [0.0, -2.9], face: 0, w: 2.0, d: 0.85, tableH: 0.78, postH: 2.25, cloth: ["#2a6fd0", "#2a6fd0"], sign: "SAYUR" };
export const STALL_B: StallSpec = { at: [1.4, 2.9], face: Math.PI, w: 2.6, d: 0.95, tableH: 0.82, postH: 2.45, cloth: ["#e8732a", "#f6efe0"], sign: "ES DARI KOTA" };
/** background stalls (both sides of the lane), cloth colours vary by seed */
export const STALLS_BG: StallSpec[] = [
  { at: [-4.2, -2.9], face: 0, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#e8732a", "#e8732a"], sign: "TOMAT" },
  { at: [-8.4, -2.9], face: 0, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#2a6fd0", "#2a6fd0"] },
  { at: [4.4, -2.9], face: 0, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#3f9a4a", "#f4efe2"], sign: "TERONG" },
  { at: [-3.0, 2.9], face: Math.PI, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#2a6fd0", "#2a6fd0"] },
  { at: [-7.4, 2.9], face: Math.PI, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#d8322e", "#f6efe0"] },
  { at: [5.8, 2.9], face: Math.PI, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#e8732a", "#e8732a"] },
  { at: [9.6, -2.9], face: 0, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#3f9a4a", "#3f9a4a"] },
  { at: [10.0, 2.9], face: Math.PI, w: 2.2, d: 0.85, tableH: 0.78, postH: 2.2, cloth: ["#2a6fd0", "#2a6fd0"] },
];
/** the market gate at the far −x end of the lane */
export const GATE = { x: -14, sign: "PASAR" };

// ---------- the kendi (hero object): outer pot standing on the ground in front of stall A, to the right of the table ----------
export const KENDI = { at: [1.45, -2.25] as [number, number], height: 0.92, mouth: 0.27 };
/** outer pot profile: radius at height y above its base (flat foot, round belly at 45 %, narrow neck, rolled lip) */
const KENDI_PROF: [number, number][] = [[0, 0.24], [0.06, 0.33], [0.22, 0.43], [0.45, 0.465], [0.66, 0.43], [0.8, 0.34], [0.9, 0.285], [0.955, 0.3], [1, 0.3]];
export const kendiRadius = (y: number, H = KENDI.height) => {
  const u = Math.min(1, Math.max(0, y / H));
  for (let i = 1; i < KENDI_PROF.length; i++) { const [u0, r0] = KENDI_PROF[i - 1], [u1, r1] = KENDI_PROF[i];
    if (u <= u1) { const t = (u - u0) / (u1 - u0), s = 0.5 - 0.5 * Math.cos(Math.PI * t); return H * (r0 + (r1 - r0) * s); } }
  return H * 0.3;
};
/** inner pot (small enough to carry) */
export const INNER = { base: 0.2, height: 0.62, radius: (y: number) => kendiRadius(y + 0.2) - 0.1 };   // a small pot on 20 cm of sand; rim 10 cm under the outer lip

// ---------- the ice chest (stall B): a wooden box on the ground beside the table ----------
export const CHEST = { at: [-0.25, 2.05] as [number, number], w: 1.05, d: 0.62, h: 0.58, lid: 1.15 /* rad open */ };

// ---------- the cast (marks on the ground, m) ----------
export const HERO_AT: [number, number] = [0.86, -1.87];
export const MERCHANT_AT: [number, number] = [0.68, 1.8];
/** panel 21: the merchant at dawn, by his own (borrowed) kendi beside his stall */
export const KENDI2_AT: [number, number] = [2.2, 2.3];
export const MERCHANT_END_AT: [number, number] = [1.6, 1.92];
export const TRADER1_AT: [number, number] = [-4.1, -2.0];
export const TRADER2_AT: [number, number] = [-2.6, 2.05];

// ---------- set-still views (stop 3): one frame per view ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
export const SET_VIEWS: Shot[] = [
  // 0: the lane, wide, low: both stalls, the kendi left, the ice chest right, the gate far away
  { pos: [4.6, 1.05, -0.35], target: [-1.5, 1.1, 0.1], fov: 87.7, roll: 0 },
  // 1: stall A + the kendi, medium (the hook frame)
  { pos: [1.9, 1.05, -0.55], target: [1.0, 0.75, -2.3], fov: 87.7, roll: 0 },
  // 2: stall B + the ice chest, slightly low (the chest looks grand)
  { pos: [-1.75, 0.8, 0.35], target: [0.2, 0.75, 2.0], fov: 87.7, roll: 0 },
];
export const viewCam = (F: number): Shot => SET_VIEWS[Math.min(SET_VIEWS.length - 1, Math.max(0, Math.round(F)))];
