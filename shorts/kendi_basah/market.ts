// Kendi Basah · THE MARKET SET: dry dirt lane, bamboo stalls with cloth awnings, the hero's kendi, the rich merchant's ice chest,
// painted signs, whitewashed houses, flat-top trees, far hills, a gate and two chickens. Built from kit pieces (Builder, paintedWood, cloth).
// Everything deterministic (fixed seeds). Metres; ground y = 0. Origin of a stall = middle of the table's front edge.
import * as THREE from "three";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { Builder } from "../../kit/builder";
import { cloth, type Cloth } from "../../kit/cloth";
import { KENDI, kendiRadius, INNER, CHEST, type StallSpec } from "./layout";

// ---------- small helpers ----------
const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** cached flat world material; shine 0 = matte, 1 = polished */
export const mt = (c: string, shine = 0, o: { trans?: number; e?: number; side?: THREE.Side } = {}) => {
  const k = `${c}|${shine}|${o.trans ?? 1}|${o.e ?? 0}|${o.side ?? 0}`; let m = MATS.get(k);
  if (!m) { m = worldMat(c, { shine, ...(o.e ? { emissive: c, e: o.e } : {}) }); m.side = o.side ?? THREE.FrontSide;
    if (o.trans !== undefined && o.trans < 1) { m.transparent = true; m.opacity = o.trans; m.depthWrite = false; } MATS.set(k, m); }
  return m; };
const rnd = (seed: number) => { let s = (seed * 16807) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const shadowed = <T extends THREE.Object3D>(g: T) => { g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const vary = (hex: string, r: () => number, k = 0.06) => { const c = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  c.setHSL((hsl.h + (r() - 0.5) * 0.016 + 1) % 1, hsl.s, Math.min(0.95, Math.max(0.05, hsl.l * (1 + (r() - 0.5) * k * 2)))); return `#${c.getHexString()}`; };
const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export const COL = { bamboo: "#d6b26a", bambooDark: "#a88446", plank: "#b98552", plankDark: "#8a5a32", terracotta: "#c4683a", terraWet: "#8c4426", sand: "#e2c58c",
  tomato: "#e33b2a", eggplant: "#6b2f8f", chili: "#d92a1e", leaf: "#3f9a3a", ice: "#bfeaff", zinc: "#a9b4bd", wall: "#f1e6d0", roof: "#c0582e", shutter: "#3d7fa6" };

// ---------- the ground: packed dry earth with pebbles, soft patches and cart ruts ----------
export const ground = () => {
  const tex = canvasTex(1024, 1024, (g) => { const R = rnd(11);
    g.fillStyle = "#d8b98a"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 46; i++) { const x = R() * 1024, y = R() * 1024, r = 40 + R() * 140, k = R() < 0.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, k ? "rgba(236,208,160,0.45)" : "rgba(170,128,84,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      for (const dx of [0, -1024, 1024]) for (const dy of [0, -1024, 1024]) { g.save(); g.translate(dx, dy); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); } }
    for (let i = 0; i < 520; i++) { const x = R() * 1024, y = R() * 1024, rx = 2 + R() * 6, ry = rx * (0.6 + 0.3 * R()), c = R();
      g.fillStyle = c < 0.4 ? "#b8936a" : c < 0.75 ? "#efd8b0" : "#9c7a58"; g.beginPath(); g.ellipse(x, y, rx, ry, R() * 3, 0, 7); g.fill();
      g.fillStyle = "rgba(255,244,220,0.5)"; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.35, 0, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(150,108,70,0.18)"; g.lineWidth = 14; for (const y of [330, 410]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 8 * Math.sin(x / 160)); g.stroke(); }
  }, true);
  tex.repeat.set(30, 30);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), m); me.rotation.x = -Math.PI / 2; me.receiveShadow = true;
  // far plain beyond the houses: same earth, no repeat detail, sinks into the fog
  const far = new THREE.Mesh(new THREE.RingGeometry(55, 900, 48), mt("#d6b183")); far.rotation.x = -Math.PI / 2; far.position.y = -0.02; far.receiveShadow = true;
  const g = new THREE.Group(); g.add(me, far); g.userData.noInk = true; return g;
};

// ---------- painted sign: a plank board with bold letters (emissive so the sun does not wash it out) ----------
export const sign = (text: string, w: number, h: number, bg = "#f4e2b8", fg = "#7a2a14") => {
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = canvasTex(W, H, (g) => { g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(120,70,30,0.25)"; g.lineWidth = 4; for (let y = H / 3; y < H; y += H / 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = fg; g.lineWidth = H * 0.06; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1);
    let fs = H * 0.62; g.font = `900 ${fs}px "Arial Black", "DejaVu Sans", sans-serif`; while (g.measureText(text).width > W * 0.86) { fs *= 0.92; g.font = `900 ${fs}px "Arial Black", "DejaVu Sans", sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#ffffff"; g.lineWidth = fs * 0.12; g.strokeText(text, W / 2, H * 0.54); g.fillStyle = fg; g.fillText(text, W / 2, H * 0.54); });
  const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35, roughness: 0.85 });
  const B = new Builder(), frame = paintedWood({ base: COL.plankDark, metres: 0.6, width: 0.08 });
  B.box(w + 0.06, h + 0.06, 0.03, frame, 0, 0, -0.018, 0.01);
  const g = B.done(); const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); face.position.z = 0.0; face.castShadow = true; g.add(face);
  return shadowed(g);
};

// ---------- vegetables and baskets (simple flat shapes, readable at a distance) ----------
const tomato = (B: Builder, x: number, y: number, z: number, r: number, R: () => number, ripe = 1) => {
  B.ball(r, mt(ripe > 0.5 ? vary(COL.tomato, R, 0.05) : "#c98a3a", 0.45), x, y + r * 0.85, z, [1, 0.85, 1]);
  B.cyl(r * 0.22, r * 0.12, mt("#2f7a2c"), x, y + r * 1.62, z, [0, 0, 0], 6, r * 0.05); };
const eggplant = (B: Builder, x: number, y: number, z: number, L: number, ang: number, R: () => number, limp = 0) => {
  B.at([x, y + L * 0.17, z], [0, ang, Math.PI / 2 - limp], 1, () => { B.ball(L * 0.2, mt(vary(COL.eggplant, R, 0.04), 0.55), 0, -L * 0.1, 0, [1, 1.5, 1]); B.ball(L * 0.15, mt(vary(COL.eggplant, R, 0.04), 0.55), 0, L * 0.18, 0, [1, 1.3, 1]);
    B.cyl(L * 0.09, L * 0.08, mt("#3c7a2e"), 0, L * 0.38, 0, [0, 0, 0], 8, L * 0.04); }); };
export const basket = (B: Builder, x: number, y: number, z: number, r: number, h: number, fill: "tomato" | "eggplant" | "chili", seed: number) => {
  const R = rnd(seed), weave = paintedWood({ base: "#c79a55", metres: 0.4, width: 0.025, vertical: true, grain: 0.3, variation: 0.14 });
  B.put(new THREE.CylinderGeometry(r, r * 0.8, h, 22, 1, true), weave, [x, y + h / 2, z]);
  B.put(new THREE.CircleGeometry(r * 0.8, 20), weave, [x, y + 0.005, z], [-Math.PI / 2, 0, 0]);
  B.put(new THREE.TorusGeometry(r, 0.012, 6, 28), mt("#9a6f34"), [x, y + h, z], [Math.PI / 2, 0, 0]);
  const top = y + h * 0.78;
  for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = r * 0.62 * Math.sqrt(R());
    if (fill === "tomato") tomato(B, x + d * Math.cos(a), top + R() * 0.02, z + d * Math.sin(a), 0.045, R);
    else if (fill === "eggplant") eggplant(B, x + d * Math.cos(a) * 0.7, top, z + d * Math.sin(a) * 0.7, 0.2, R() * 3, R);
    else B.put(new THREE.CapsuleGeometry(0.012, 0.07, 3, 6), mt(COL.chili, 0.5), [x + d * Math.cos(a), top + 0.01, z + d * Math.sin(a)], [Math.PI / 2, R() * 3, 0]); }
};

// ---------- a bamboo stall with a cloth awning ----------
export type Stall = THREE.Group & { awning: Cloth };
export const stall = (s: StallSpec, seed: number, goods: (B: Builder) => void): Stall => {
  const B = new Builder(), R = rnd(seed), bam = mt(COL.bamboo, 0.25), node = mt(COL.bambooDark, 0.2);
  const top = paintedWood({ base: vary(COL.plank, R), width: 0.12, metres: 1.2, grain: 1.2, edge: 0.2 });
  const { w, d, tableH: tH, postH: pH } = s;
  // table: slatted top on four bamboo legs + a shelf below with sacks
  B.box(w, 0.05, d, top, 0, tH, -d / 2, 0.012);
  B.box(w * 0.96, 0.035, d * 0.9, top, 0, 0.22, -d / 2, 0.01);
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) for (const z of [-0.06, -d + 0.06]) B.cyl(0.03, tH, bam, x, tH / 2, z);
  // four tall posts with nodes (front posts shorter: the awning slopes towards the lane)
  const posts: [number, number, number][] = [[-w / 2 - 0.05, 0.25, pH - 0.25], [w / 2 + 0.05, 0.25, pH - 0.25], [-w / 2 - 0.05, -d - 0.25, pH], [w / 2 + 0.05, -d - 0.25, pH]];
  for (const [x, z, h] of posts) { B.cyl(0.04, h, bam, x, h / 2, z); for (let y = 0.4; y < h; y += 0.45) B.cyl(0.046, 0.03, node, x, y, z); }
  // cross poles
  B.cyl(0.032, w + 0.2, bam, 0, pH - 0.25, 0.25, [0, 0, Math.PI / 2]); B.cyl(0.032, w + 0.2, bam, 0, pH, -d - 0.25, [0, 0, Math.PI / 2]);
  // sacks under the table
  for (let i = 0; i < 3; i++) B.ball(0.17, mt(vary("#cfae7a", R, 0.08)), -w / 2 + 0.35 + i * (w / 3.2), 0.26 + 0.15, -d / 2 - 0.05 + (R() - 0.5) * 0.1, [1, 0.8, 0.9]);
  goods(B);
  const g = B.done() as Stall;
  // awning: striped cloth from the back pole down to the front pole, overhanging both sides
  const depth = Math.hypot(d + 0.5, 0.25), aw = cloth({ corners: [[-w / 2 - 0.25, 0], [w / 2 + 0.25, 0], [w / 2 + 0.25, depth + 0.25], [-w / 2 - 0.25, depth + 0.25]],
    drawing: (c, W, H) => { const n = 9; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? s.cloth[1] : s.cloth[0]; c.fillRect((i * W) / n, 0, W / n + 1, H); }
      c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, 0, W, H * 0.05); c.fillStyle = s.cloth[0]; for (let i = 0; i < 2 * n; i++) { c.beginPath(); c.arc((i + 0.5) * W / (2 * n), H * 0.02, W / (4 * n), 0, Math.PI); c.fill(); } },
    belly: -0.08, wind: 0.35, seg: [16, 10] });
  aw.rotation.set(-Math.PI / 2 + Math.atan2(0.25, d + 0.5), 0, 0); aw.position.set(0, pH - 0.2, 0.48); g.add(aw); g.awning = aw;
  if (s.sign) { const sg = sign(s.sign, Math.min(1.4, w * 0.6), 0.36); sg.position.set(0, pH - 0.42, 0.29); g.add(sg); }
  g.position.set(s.at[0], 0, s.at[1]); g.rotation.y = s.face;
  return shadowed(g);
};

// ---------- the KENDI: outer clay pot (wet: dark, glossy, beaded with drops), sand ring, inner pot with tomatoes ----------
export type KendiObj = THREE.Group & { setWet: (k: number) => void; /** build state: inner = 0 hidden … 1 seated (or a local position while it is carried), sand 0-1, veg on/off */ setBuild: (o: { inner?: number | THREE.Vector3; sand?: number; veg?: boolean }) => void; innerG: THREE.Group };
export const kendi = (wet = 1): KendiObj => {
  const H = KENDI.height, prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) { const y = (i / 28) * H; prof.push(new THREE.Vector2(kendiRadius(y), y)); }
  const geo = new THREE.LatheGeometry(prof, 56);
  // clay texture: throwing rings + a painted band + soft vertical drip streaks (the wet look is a darker tint + low roughness)
  const tex = canvasTex(1024, 512, (g) => { const R = rnd(5); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 512);
    for (let y = 0; y < 512; y += 9 + R() * 8) { g.fillStyle = `rgba(120,60,30,${0.05 + 0.06 * R()})`; g.fillRect(0, y, 1024, 2 + R() * 3); }
    g.fillStyle = "rgba(255,246,228,0.9)"; g.fillRect(0, 512 * 0.27, 1024, 10); g.fillRect(0, 512 * 0.31, 1024, 4);
    g.fillStyle = "rgba(255,246,228,0.9)"; for (let i = 0; i < 26; i++) { const x = (i + 0.5) * 1024 / 26; g.beginPath(); g.moveTo(x - 14, 512 * 0.27); g.lineTo(x, 512 * 0.22); g.lineTo(x + 14, 512 * 0.27); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = R() * 1024, y0 = 512 * (0.3 + 0.4 * R()), L = 60 + R() * 140; const gr = g.createLinearGradient(0, y0, 0, y0 + L);
      gr.addColorStop(0, "rgba(90,40,20,0)"); gr.addColorStop(0.3, "rgba(90,40,20,0.16)"); gr.addColorStop(1, "rgba(90,40,20,0.05)"); g.fillStyle = gr; g.fillRect(x - 3, y0, 6, L); } });
  tex.wrapS = THREE.RepeatWrapping; tex.flipY = true;
  const clay = new THREE.MeshStandardMaterial({ map: tex, color: new THREE.Color(COL.terracotta), roughness: 0.85, side: THREE.DoubleSide });   // double-sided: seen from above, the inside wall shows
  const outer = new THREE.Mesh(geo, clay);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(kendiRadius(0.02), 24), mt("#7a3a20")); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02;
  const g = new THREE.Group() as KendiObj; g.add(outer, floor);
  // rolled lip
  const lip = new THREE.Mesh(new THREE.TorusGeometry(kendiRadius(H) - 0.004, 0.022, 10, 48), mt("#b55a30", 0.3)); lip.rotation.x = Math.PI / 2; lip.position.y = H; g.add(lip);
  // sand ring between the two pots (seen from above), the inner pot rising out of it
  const sand = new THREE.Mesh(new THREE.RingGeometry(INNER.radius(INNER.height) + 0.025, kendiRadius(H) - 0.01, 40), mt(COL.sand)); sand.rotation.x = -Math.PI / 2; sand.position.y = H - 0.07; g.add(sand);
  const ip: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const y = (i / 16) * INNER.height; ip.push(new THREE.Vector2(Math.max(0.04, INNER.radius(y)), y)); }
  const innerG = new THREE.Group(); g.add(innerG);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(ip, 40), mt("#d8814c", 0.1, { side: THREE.DoubleSide })); inner.position.y = INNER.base; innerG.add(inner);
  const ilip = new THREE.Mesh(new THREE.TorusGeometry(INNER.radius(INNER.height), 0.014, 8, 40), mt("#e08e58", 0.2)); ilip.rotation.x = Math.PI / 2; ilip.position.y = INNER.base + INNER.height; innerG.add(ilip);
  // tomatoes inside the inner pot, peeking out
  const B = new Builder(), R = rnd(21), rIn = INNER.radius(INNER.height) * 0.7;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + R(), d = rIn * (0.3 + 0.6 * R()); tomato(B, d * Math.cos(a), INNER.base + INNER.height - 0.1 + R() * 0.03, d * Math.sin(a), 0.05, R); }
  const veg = B.done(); innerG.add(veg);
  // water beads on the outer wall: tiny glossy spheres, more towards the belly
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.28, envMapIntensity: 2.5 }), 220);
  { const R2 = rnd(33), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(); let n = 0;
    while (n < 220) { const y = H * (0.12 + 0.72 * R2()), a = R2() * 6.28, r = kendiRadius(y) + 0.003, sz = 0.003 + 0.004 * R2();
      M.compose(new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a)), q, s.set(sz, sz * 1.25, sz)); drops.setMatrixAt(n++, M); } }
  drops.castShadow = false; drops.userData.noInk = true; g.add(drops);
  // a damp dark patch on the ground around the foot
  const damp = new THREE.Mesh(new THREE.CircleGeometry(kendiRadius(0) * 2.1, 32), new THREE.MeshBasicMaterial({ color: "#7a5434", transparent: true, opacity: 0.35, depthWrite: false })); damp.rotation.x = -Math.PI / 2; damp.position.y = 0.004; damp.scale.set(1.2, 1, 1); g.add(damp);
  g.setWet = (k: number) => { clay.color.set(COL.terracotta).lerp(new THREE.Color(COL.terraWet), k * 0.75); clay.roughness = 0.85 - 0.5 * k; drops.visible = k > 0.2; drops.count = Math.round(220 * k);
    (damp.material as THREE.MeshBasicMaterial).opacity = 0.35 * k; };
  g.setBuild = (o) => {
    if (o.inner !== undefined) { if (typeof o.inner === "number") { innerG.visible = o.inner > 0; innerG.position.set(0, (1 - o.inner) * 0.75, 0); } else { innerG.visible = true; innerG.position.copy(o.inner); } }
    if (o.sand !== undefined) { sand.visible = o.sand > 0.01; sand.position.y = H - 0.07 - (1 - o.sand) * 0.45; const r0 = kendiRadius(sand.position.y); sand.scale.setScalar(Math.min(1.25, r0 / (kendiRadius(H) - 0.01))); }
    if (o.veg !== undefined) veg.visible = o.veg; };
  g.innerG = innerG;
  g.setWet(wet);
  g.position.set(KENDI.at[0], 0, KENDI.at[1]);
  shadowed(g); drops.castShadow = false; damp.castShadow = false; return g;
};

/** gayung: half a coconut shell on a bamboo handle (origin = middle of the bowl's rim) */
export const gayung = () => { const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mt("#6b4126", 0.15, { side: THREE.DoubleSide })); g.add(bowl);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.42, 8), mt(COL.bamboo, 0.2)); h.rotation.z = Math.PI / 2 - 0.25; h.position.set(0.25, 0.04, 0); g.add(h);
  return shadowed(g); };

// ---------- the ICE CHEST: thick wooden box lined with zinc, lid open on its hinges, blocks of ice inside, rope handles ----------
export const iceChest = (lid = CHEST.lid) => {
  const { w, d, h } = CHEST, B = new Builder(), wood = paintedWood({ base: "#5d86b8", width: 0.14, metres: 1.1, grain: 0.8, edge: 0.25 }), trim = paintedMetal("#c99a2e", { rough: 0.35, metal: 0.5 });
  const t = 0.05, zinc = paintedMetal("#d6e0e6", { rough: 0.35, metal: 0.25 });
  B.box(w, h, t, wood, 0, h / 2, d / 2 - t / 2, 0.01); B.box(w, h, t, wood, 0, h / 2, -d / 2 + t / 2, 0.01);
  B.box(t, h, d, wood, w / 2 - t / 2, h / 2, 0, 0.01); B.box(t, h, d, wood, -w / 2 + t / 2, h / 2, 0, 0.01); B.box(w, t, d, wood, 0, t / 2 + 0.06, 0, 0.01);
  B.box(w - 2 * t, 0.01, d - 2 * t, zinc, 0, h - 0.06, 0, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.box(0.07, h + 0.01, 0.07, trim, x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02), 0.01);
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.box(0.08, 0.06, 0.08, mt("#3b2a1c"), x * (w / 2 - 0.08), 0.03, z * (d / 2 - 0.08), 0.01);
  B.put(new THREE.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), mt("#c9a46a"), [w / 2 + 0.005, h * 0.7, 0], [0, Math.PI / 2, 0]);
  B.put(new THREE.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), mt("#c9a46a"), [-w / 2 - 0.005, h * 0.7, 0], [0, Math.PI / 2, 0]);
  const g = B.done();
  // lid on its back hinge, open by `lid` rad
  const L = new Builder(); L.box(w + 0.03, 0.06, d + 0.03, wood, 0, 0.03, d / 2, 0.01); L.box(w - 0.1, 0.012, d - 0.1, zinc, 0, -0.004, d / 2, 0);
  const lg = L.done(); lg.position.set(0, h, -d / 2); lg.rotation.x = -lid; g.add(lg); g.userData.lid = lg;
  // ice blocks: pale, a little see-through, with a cool glow
  const ice = new THREE.MeshStandardMaterial({ color: "#c8f0ff", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.92, emissive: new THREE.Color("#8fdcff"), emissiveIntensity: 0.45 });
  const R = rnd(9), ices: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const bx = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.22), ice); ices.push(bx); bx.position.set(-w / 2 + 0.22 + i * 0.22, h - 0.02 + R() * 0.04, (R() - 0.5) * 0.18); bx.rotation.set((R() - 0.5) * 0.2, (R() - 0.5) * 0.6, (R() - 0.5) * 0.2); bx.castShadow = true; g.add(bx); }
  g.userData.ice = ices;
  g.position.set(CHEST.at[0], 0, CHEST.at[1]); g.rotation.y = Math.PI;
  return shadowed(g);
};

// ---------- background: whitewashed houses with tiled roofs and blue shutters ----------
export const house = (B: Builder, x: number, z: number, w: number, d: number, h: number, seed: number, faceZ: 1 | -1) => {
  const R = rnd(seed), wall = mt(vary(COL.wall, R, 0.05)), roof = paintedWood({ base: vary(COL.roof, R, 0.06), width: 0.16, metres: 1.6, grain: 0.2, edge: 0.3, seamWidth: 0.02 });
  B.box(w, h, d, wall, x, h / 2, z, 0.04);
  B.box(w, 0.18, d, mt("#d8c8a8"), x, 0.09, z, 0.02);   // a darker plinth
  // pitched roof: two slabs
  const slope = 0.5, half = d / 2 + 0.3, L = half / Math.cos(slope);
  B.box(w + 0.5, 0.08, L, roof, x, h + Math.sin(slope) * L / 2, z - half / 2, 0.01, [-slope, 0, 0]);
  B.box(w + 0.5, 0.08, L, roof, x, h + Math.sin(slope) * L / 2, z + half / 2, 0.01, [slope, 0, 0]);
  // door and windows on the lane side
  const fz = z + faceZ * (d / 2 + 0.012), shut = mt(vary(COL.shutter, R, 0.08), 0.2);
  B.box(0.9, 1.9, 0.04, paintedWood({ base: "#7a4a2a", width: 0.15, metres: 1, vertical: true }), x - w * 0.22, 0.95, fz, 0.01);
  for (const dx of [0.12, 0.36]) { B.box(0.7, 0.8, 0.02, mt("#3b3040"), x + w * dx, 1.55, fz, 0); B.box(0.34, 0.84, 0.035, shut, x + w * dx - 0.37, 1.55, fz + faceZ * 0.01, 0.01); B.box(0.34, 0.84, 0.035, shut, x + w * dx + 0.37, 1.55, fz + faceZ * 0.01, 0.01); }
};
/** flat-topped dry-country tree */
export const tree = (B: Builder, x: number, z: number, s: number, seed: number) => {
  const R = rnd(seed), bark = mt("#7a5236"), leaf = mt(vary("#6f9a3a", R, 0.08), 0.05), leaf2 = mt(vary("#89b04a", R, 0.08), 0.05);
  B.cyl(0.12 * s, 2.6 * s, bark, x, 1.3 * s, z, [0, 0, 0.08], 8, 0.08 * s);
  for (const [dx, dz, a] of [[0.9, 0.2, -0.7], [-0.8, -0.3, 0.6]]) B.cyl(0.06 * s, 1.5 * s, bark, x + dx * 0.5 * s, 2.7 * s, z + dz * 0.5 * s, [dz * 0.6, 0, a], 6, 0.04 * s);
  for (let i = 0; i < 5; i++) B.ball(0.9 * s, i % 2 ? leaf : leaf2, x + (R() - 0.5) * 2.2 * s, 3.2 * s + R() * 0.3 * s, z + (R() - 0.5) * 1.4 * s, [1.5, 0.38, 1.1]);
};
/** the market gate with its sign */
export const gate = (x: number, label: string) => { const B = new Builder(), wood = paintedWood({ base: "#8a5a32", width: 0.14, metres: 1.2 });
  for (const z of [-2.6, 2.6]) B.box(0.3, 4.2, 0.3, wood, x, 2.1, z, 0.03);
  B.box(0.34, 0.3, 6.0, wood, x, 4.1, 0, 0.03); B.box(0.25, 0.2, 5.6, wood, x, 3.55, 0, 0.03);
  const g = B.done(); const s = sign(label, 2.6, 0.7, "#f2c94a", "#8a1f12"); s.position.set(x + 0.17, 3.85, 0); s.rotation.y = Math.PI / 2; g.add(s); return shadowed(g); };

/** a chicken (origin at its feet), turned by `ry` */
export const chicken = (color = "#f4efe6", seed = 1) => { const B = new Builder(), R = rnd(seed), body = mt(vary(color, R, 0.05)), red = mt("#d8322a", 0.3), yel = mt("#f0a020", 0.2);
  B.ball(0.13, body, 0, 0.2, 0, [1.25, 0.95, 0.9]); B.ball(0.07, body, 0.13, 0.33, 0); B.ball(0.035, red, 0.14, 0.41, 0, [1, 0.8, 0.5]);
  B.put(new THREE.ConeGeometry(0.02, 0.05, 6), yel, [0.21, 0.33, 0], [0, 0, -Math.PI / 2]); B.ball(0.02, red, 0.17, 0.28, 0);
  B.ball(0.08, mt(vary("#3a3a3a", R, 0.1)), -0.15, 0.27, 0, [0.8, 1.2, 0.4]);
  for (const z of [-0.04, 0.04]) B.cyl(0.008, 0.1, yel, 0, 0.05, z);
  const g = B.done(); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), mt("#1a1210")); eye.position.set(0.17, 0.35, 0.04); g.add(eye); return shadowed(g); };

/** far hills that close the horizon (no ink, they sit in the fog) */
export const hills = () => { const g = new THREE.Group(), R = rnd(77);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + R() * 0.3, d = 260 + R() * 120, s = 60 + R() * 70;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mt(vary(i % 2 ? "#c59a6a" : "#b9905e", R, 0.06)));
    m.scale.set(s * 1.8, s * (0.25 + 0.2 * R()), s); m.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); g.add(m); }
  g.userData.noInk = true; return g; };
