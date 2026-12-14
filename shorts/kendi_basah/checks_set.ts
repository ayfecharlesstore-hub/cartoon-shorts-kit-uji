// Kendi Basah · CHECKS WITHOUT RENDERING (set-still version): planted feet and air between bodies and the set, on every view.
// The camera checker is not run here: the set still is 3 separate fixed views, not a camera path (it comes with the animation).
//   npx esbuild shorts/kendi_basah/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs
import { checkContacts, capsuleAir, lathe, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3 } from "../../kit/character/skeleton";
import { SET_VIEWS, D_SCALE, KENDI, kendiRadius, CHEST, STALL_A, STALL_B } from "./layout";
import { heroPose, merchantPose, trader1Pose, trader2Pose } from "./acting_set";
import { HERO, MERCHANT, TRADER1, TRADER2 } from "./cast";

const FR = SET_VIEWS.length, ANKLE = 0.034 * D_SCALE;
const m = (p: number[]): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => { const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [{ x, z, y0: 0, y1: y * D_SCALE, r: 0.3 * D_SCALE }, { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE }, { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap | Cap[], B: Cap | Cap[]) => { let w = Infinity; for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b)); return w; };
const kendiBody: Cap = { x: KENDI.at[0], z: KENDI.at[1], y0: 0, y1: KENDI.height, r: kendiRadius(KENDI.height * 0.45) };
const chestBody: Cap = { x: CHEST.at[0], z: CHEST.at[1], y0: 0, y1: CHEST.h, r: Math.hypot(CHEST.w, CHEST.d) / 2 };
/** a table seen from above as a row of capsules along its front edge (radius = half its depth) */
const table = (s: typeof STALL_A): Cap[] => { const dir = Math.cos(s.face) >= 0 ? -1 : 1, out: Cap[] = [];
  for (let i = 0; i <= 6; i++) out.push({ x: s.at[0] - s.w / 2 + (i * s.w) / 6, z: s.at[1] + dir * s.d / 2, y0: 0, y1: s.tableH, r: s.d / 2 }); return out; };
void lathe;

const cast = [["hero", heroPose, HERO], ["merchant", merchantPose, MERCHANT], ["trader1", trader1Pose, TRADER1], ["trader2", trader2Pose, TRADER2]] as const;
const con = checkContacts({ frames: FR,
  touches: [],
  // the foot that carries the weight (the free one rests on its toe and is not planted)
  // each view is its own shot (the body turns to that view's camera), so the feet are checked per view
  feet: cast.flatMap(([n, p]) => SET_VIEWS.map((_, v) => { const right = !p(v).footR.toe;
    return { name: `${n} ${right ? "right" : "left"} foot (weight), view ${v}`, from: v, to: v, foot: (F: number) => m(right ? p(F).footR.p : p(F).footL.p), ground: ANKLE }; })),
  clear: [
    { name: "hero ↔ kendi", air: (F) => air(body(heroPose(F), HERO.style.width), kendiBody) },
    { name: "hero ↔ table A", air: (F) => air(body(heroPose(F), HERO.style.width), table(STALL_A)) },
    { name: "merchant ↔ ice chest", air: (F) => air(body(merchantPose(F), MERCHANT.style.width), chestBody) },
    { name: "merchant ↔ table B", air: (F) => air(body(merchantPose(F), MERCHANT.style.width), table(STALL_B)) },
    { name: "hero ↔ merchant", air: (F) => air(body(heroPose(F), HERO.style.width), body(merchantPose(F), MERCHANT.style.width)), minAir: 0.1 },
    { name: "trader2 ↔ ice chest", air: (F) => air(body(trader2Pose(F), TRADER2.style.width), chestBody) },
    { name: "trader1 ↔ its table", air: (F) => air(body(trader1Pose(F), TRADER1.style.width), table({ ...STALL_A, at: [-4.2, -2.9], w: 2.2 })) },
  ] });
console.log(["CONTACTS (set still, " + FR + " views)", ...con.lines, "", `RESULT: ${con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(con.pass ? 0 : 1);
