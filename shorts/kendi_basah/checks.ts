// Kendi Basah · CHECKS WITHOUT RENDERING (block 1, f0-580): camera path, planted feet per shot, hands that hold things, air between bodies and props.
//   npx esbuild shorts/kendi_basah/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3 } from "../../kit/character/skeleton";
import { D_SCALE, KENDI, kendiRadius, CHEST, HEIGHT, KENDI2_AT } from "./layout";
import { SHOTS, CUTS, END, camAt } from "./shots";
import { POSES, heroPose, merchantPose, trader1Pose, trader2Pose, gayungAt, gayung2At, lidEdge, eggplantAt, kendiState, tomatoAt, QUEUE, HAND_R } from "./acting";
import { HERO, MERCHANT, TRADER1, TRADER2 } from "./cast";

const FR = END + 1, ANKLE = 0.034 * D_SCALE;
const m = (p: number[] | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
/** the solved skeleton at frame F, seen from that frame's camera (as the renderer does) */
const joints = (pose: Pose3, F: number) => { const c = camAt(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()); };
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => { const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [{ x, z, y0: 0, y1: y * D_SCALE, r: 0.3 * D_SCALE }, { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE }, { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap | Cap[], B: Cap | Cap[]) => { let w = Infinity; for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b)); return w; };
const kendiBody: Cap = { x: KENDI.at[0], z: KENDI.at[1], y0: 0, y1: KENDI.height, r: kendiRadius(KENDI.height * 0.45) };
const chestBody: Cap = { x: CHEST.at[0], z: CHEST.at[1], y0: 0, y1: CHEST.h, r: Math.hypot(CHEST.w, CHEST.d) / 2 };

const cam = checkCamera({ frames: FR - 1, height: HEIGHT, shot: camAt, cuts: CUTS, limits: { maxCuts: 36, jumpMetres: 0.35, jumpDegrees: 8 } });
const cast = [["hero", heroPose], ["merchant", merchantPose], ["trader1", trader1Pose], ["trader2", trader2Pose]] as const;
const con = checkContacts({ frames: FR,
  touches: [],
  feet: POSES.flatMap((c) => SHOTS.filter((s) => c.on(s.f0) && c.on(s.f1)).map((s) => { const right = !c.pose(s.f0).footR.toe;
    return { name: `${c.id} ${right ? "R" : "L"} foot, shot ${s.id}`, from: s.f0, to: s.f1, foot: (F: number) => m(right ? c.pose(F).footR.p : c.pose(F).footL.p), ground: ANKLE }; })),
  clear: [
    { name: "hero ↔ kendi", air: (F) => air(body(heroPose(F), HERO.style.width), kendiBody) },
    { name: "merchant ↔ borrowed kendi (dawn)", air: (F) => (F < 2622 ? 1 : air(body(merchantPose(F), MERCHANT.style.width), { x: KENDI2_AT[0], z: KENDI2_AT[1], y0: 0, y1: KENDI.height, r: kendiRadius(KENDI.height * 0.45) })) },
    { name: "buyers ↔ each other and the hero", air: (F) => { if (F < QUEUE[0] || F > QUEUE[1]) return 1; const bs = POSES.filter((c) => c.id.startsWith("buyer") || c.id === "hero").map((c) => body(c.pose(F), c.style.width ?? 1)); let w = 1;
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) w = Math.min(w, air(bs[i], bs[j])); return w; } },
    { name: "merchant ↔ ice chest", air: (F) => air(body(merchantPose(F), MERCHANT.style.width), chestBody) },
    { name: "trader2 ↔ ice chest", air: (F) => air(body(trader2Pose(F), TRADER2.style.width), chestBody) },
    { name: "hero ↔ sand sack (night)", air: (F) => (F < 854 ? 1 : air(body(heroPose(F), HERO.style.width), { x: KENDI.at[0] + 0.05, z: KENDI.at[1] - 0.6, y0: 0, y1: 0.45, r: 0.22 })) },
    { name: "trader1 ↔ trader2", air: (F) => air(body(trader1Pose(F), TRADER1.style.width), body(trader2Pose(F), TRADER2.style.width)), minAir: 0.1 },
  ] });
// REACH: the solved hand must reach what it holds (the IK stops at arm's length): gap between the hand ball and its target ≤ 3 cm
const reach = (name: string, f0: number, f1: number, hand: (F: number) => P3, target: (F: number) => P3, max = 0.03) => {
  let w = 0, wf = f0; for (let F = f0; F <= f1; F++) { const a = hand(F), b = target(F), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d > w) { w = d; wf = F; } }
  return { line: `REACH ${name} (f${f0}-${f1}): widest gap ${(w * 100).toFixed(1)} cm at f${wf} (≤ ${max * 100} cm) → ${w <= max ? "PASS" : "FAIL"}`, pass: w <= max }; };
const R = [reach("hero right hand → gayung grip", 0, 145, (F) => m(joints(heroPose(F), F).handR), (F) => gayungAt(F).hand),
  reach("merchant left hand → lid edge", 440, 475, (F) => m(joints(merchantPose(F), F).handL), (F) => lidEdge(F)),
  reach("trader 1 right hand → eggplant", 318, 367, (F) => m(joints(trader1Pose(F), F).handR), (F) => eggplantAt(F).hold),
  reach("hero right hand → gayung (day, sad, sand, night water)", 0, 1089, (F) => m(joints(heroPose(F), F).handR), (F) => { const g = gayungAt(F); return g.held && !kendiState(F).carried ? g.hand : m(joints(heroPose(F), F).handR); }),
  reach("hero right hand → tomato in the pot", 1585, 1585, (F) => m(joints(heroPose(F), F).handR), (F) => tomatoAt(F).inPot, 0.04),
  reach("merchant right hand → gayung (dawn)", 2622, 2728, (F) => m(joints(merchantPose(F), F).handR), (F) => gayung2At(F).hand),
  reach("hero hands → small pot (carried)", 854, 934, (F) => { const j = joints(heroPose(F), F), p = heroPose(F); return [Math.max(dist(m(j.handR), m(p.handR as number[])), dist(m(j.handL), m(p.handL as number[]))), 0, 0]; }, () => [0, 0, 0])];
function dist(a: P3, b: P3) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
// compact report: every FAIL line, and a count of the PASS lines
const lines = con.lines.filter((l) => l.includes("FAIL")), passN = con.lines.filter((l) => l.includes("PASS")).length;
const ok = cam.pass && con.pass && R.every((r) => r.pass);
console.log(["CAMERA", ...cam.lines, "", `CONTACTS: ${passN} PASS`, ...lines, ...R.map((r) => r.line), "", `RESULT: ${ok ? "PASS" : "FAIL"}`].join("\n"));
process.exit(ok ? 0 : 1);
