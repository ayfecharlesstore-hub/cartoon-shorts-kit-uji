// Kendi Basah · THE WORLD: lights + the market set + ink. Metres, ground y = 0.
//   const W = mountWorld(scene, gl);  await W.load();   every frame:  const e = W.update(F, cam, { a: "afternoon" });  W.siteLight(W.chars, e);
// W.chars is a group at the ground, scaled to D_SCALE: the characters (in D) go there.
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { Builder } from "../../kit/builder";
import { applySiteLight } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { stall, kendi, gayung, iceChest, basket, chicken, mt, COL, type Stall } from "./market";
import { pavedGround, ruko, palm, banana, gapura, greenHills, tampah, bananaBunch } from "./indo";
import { STALL_A, STALL_B, STALLS_BG, GATE, KENDI, LANE, D_SCALE } from "./layout";

export type HourMix = { a: Hour; b?: Hour; k?: number };
export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L: Lights = mountLights(scene, gl);
  root.add(pavedGround(LANE.halfWidth), greenHills());

  // ---- stall A (hero): vegetables laid out on the table, tomatoes in baskets ----
  const A = stall(STALL_A, 3, (B) => { const y = STALL_A.tableH + 0.025;
    tampah(B, -0.62, y, -0.38, 0.3, "tomato", 4); tampah(B, 0.02, y, -0.42, 0.3, "eggplant", 5); tampah(B, 0.6, y, -0.36, 0.26, "chili", 6);
    bananaBunch(B, -0.7, STALL_A.postH - 0.3, 0.25, 7);
  });
  // ---- stall B (rich merchant): bigger, painted, piled high ----
  const Bst = stall(STALL_B, 8, (B) => {
    for (let i = 0; i < 4; i++) tampah(B, -0.95 + i * 0.62, STALL_B.tableH + 0.025, -0.42, 0.3, (["eggplant", "tomato", "greens", "chili"] as const)[i], 20 + i);
    for (const x of [-1.0, 0.9]) bananaBunch(B, x, STALL_B.postH - 0.3, 0.25, 30 + Math.round(x * 10));
    B.box(0.5, 0.36, 0.36, mt("#e8c24a", 0.4), 1.0, STALL_B.tableH + 0.2, -0.75, 0.02);   // a gold-painted money box
  });
  const bg: Stall[] = STALLS_BG.map((s, i) => stall(s, 40 + i, (B) => {
    // the first background stall holds the WILTED greens of panel 2 (macro + falling leaf at x +0.65)
    for (let k = 0; k < 3; k++) tampah(B, -0.65 + k * 0.65, s.tableH + 0.025, -0.4, 0.28, i === 0 && k === 2 ? "wilted" : (["tomato", "eggplant", "chili", "greens"] as const)[(k + i) % 4], 60 + i * 5 + k);
    if (i % 2 === 0) bananaBunch(B, 0.7, s.postH - 0.3, 0.25, 90 + i); }));
  root.add(A, Bst, ...bg);

  // ---- hero object + the rival's: the wet kendi (with a gayung on its lip) and the ice chest ----
  const K = kendi(1); root.add(K);
  const gy = gayung(); gy.position.set(KENDI.at[0] - 0.05, KENDI.height + 0.03, KENDI.at[1] + 0.12); gy.rotation.set(0.15, 2.4, 0.1); root.add(gy);
  const chest = iceChest(); root.add(chest);

  // ---- dressing: clay jars and crates by the stalls, water bucket ----
  { const D = new Builder();
    for (const [x, z, s] of [[-1.35, -2.5, 0.5], [-1.15, -2.25, 0.36], [2.0, -3.3, 0.42]] as const) {
      D.put(new THREE.SphereGeometry(0.5, 18, 12), mt("#c8774a", 0.15), [x, s * 0.45, z], [0, 0, 0], [s * 0.8, s * 0.9, s * 0.8]);
      D.cyl(s * 0.22, s * 0.16, mt("#b5643a", 0.15), x, s * 0.92, z); }
    D.cyl(0.17, 0.3, mt("#5f7f9a", 0.5), 0.2, 0.15, -2.32, [0, 0, 0], 18, 0.2);   // the hero's water bucket (left of him, out of the cut-away shots)
    D.box(0.6, 0.4, 0.45, mt("#a77846"), 3.3, 0.2, 2.2, 0.02); D.box(0.5, 0.35, 0.4, mt("#b8885a"), 3.25, 0.58, 2.2, 0.02);
    // foreground of the wide view: sacks and a basket of tomatoes on the ground near the lens (cut by the frame edge)
    for (const [x, z, s] of [[3.55, -1.75, 1], [3.9, -1.45, 0.85], [3.5, 1.5, 0.95]] as const) D.ball(0.26 * s, mt("#cfae7a"), x, 0.22 * s, z, [1, 0.85, 0.9]);
    basket(D, 3.2, 0, -1.15, 0.24, 0.18, "tomato", 77); basket(D, 3.4, 0, 1.0, 0.22, 0.16, "eggplant", 78);
    root.add(D.done()); }

  // ---- background: ruko (shophouses) behind both rows of stalls, coconut palms and banana plants, the gapura ----
  { const H = new Builder(), labels = ["TOKO SUMBER REJEKI", "", "WARUNG KOPI", "", "TOKO MAKMUR JAYA", "", ""], signs: THREE.Object3D[] = [];
    for (let i = 0; i < 7; i++) { const x = -15 + i * 5.2;
      const a = ruko(H, x, -7.4, 4.8, 3.4, 100 + i, 1, labels[i] || undefined), b = ruko(H, x + 2.4, 7.6, 4.8, 3.4, 203 + i, -1, labels[(i + 3) % 7] || undefined);
      for (const s of [a, b]) if (s) signs.push(s); }
    for (const [x, z, s] of [[-6.6, -10.6, 1.1], [3.2, -11, 1.25], [12, -10.4, 1.0], [-11, 11, 1.2], [6.8, 11.2, 1.3], [-19, 3, 1.2], [-19.5, -3.5, 1.0]] as const) palm(H, x, z, s, Math.round(x * 7 + z * 3 + 99));
    for (const [x, z, s] of [[-2.4, -4.9, 1.0], [6.9, -4.7, 0.9], [-5.6, 4.8, 1.0], [3.2, 4.9, 0.85]] as const) banana(H, x, z, s, Math.round(x * 11 + z * 5 + 300));
    root.add(H.done(), ...signs); }
  root.add(gapura(GATE.x, GATE.sign));
  const hens = [chicken("#f4efe6", 1), chicken("#c8763a", 2)]; hens[0].position.set(2.5, 0, -1.2); hens[0].rotation.y = 2.4; hens[1].position.set(-2.2, 0, 0.7); hens[1].rotation.y = -0.6; root.add(...hens);

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.isInk) (o as THREE.Mesh).receiveShadow = true; });
  // thin world ink, thinner far away (references/look_and_light.md §5)
  inkOutline(root, { width: 0.012, min: 1.4, max: 2.4 });
  scene.add(root);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); root.add(chars);
  const awnings = [A.awning, Bst.awning, ...bg.map((s) => s.awning)];
  const nightOf = (h: HourMix) => (h.a === "night" ? 1 - (h.k ?? 0) : 0) + (h.b === "night" ? (h.k ?? 0) : 0);

  return { root, L, chars, kendi: K, chest, gayung: gy, hens, awnings,
    load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix) => {
      const t = 3 + F / 30, e = L.blend(h.a, h.b ?? h.a, h.k ?? 0), kN = nightOf(h);
      L.light.fit(cam, 18, 10); scene.userData.camera = cam;
      awnings.forEach((a) => a.update(t, e.sun, e.sunCol, cam, 0.45));
      INK.color.set("#3a1c10").lerp(new THREE.Color("#070b1e"), kN);
      return { ...e, night: kN };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }, lamps: { pos: [number, number, number]; color: string; strength: number; reach: number }[] = []) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
export { COL };
