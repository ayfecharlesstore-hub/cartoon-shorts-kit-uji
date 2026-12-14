// Kendi Basah · INDONESIAN MARKET PIECES (dry season): paving-block lane with packed earth at the edges, two-storey shophouses
// (ruko) with red clay tiles, coconut palms and banana plants, a brick gapura with its PASAR sign, green hills, woven trays (tampah)
// and banana bunches. Same flat painted style as market.ts. Metres, ground y = 0.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { mt, sign } from "./market";

const rnd = (seed: number) => { let s = (seed * 16807) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const vary = (hex: string, r: () => number, k = 0.06) => { const c = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  c.setHSL((hsl.h + (r() - 0.5) * 0.016 + 1) % 1, hsl.s, Math.min(0.95, Math.max(0.05, hsl.l * (1 + (r() - 0.5) * k * 2)))); return `#${c.getHexString()}`; };
const tex = (W: number, H: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** the lane: grey-red paving blocks (one repeat = 2 m), worn, with dry leaves and dust; packed brown earth outside the lane */
export const pavedGround = (laneHalf: number) => {
  const pav = tex(1024, 1024, (g) => { const R = rnd(5), bw = 1024 / 10, bh = 1024 / 20;
    g.fillStyle = "#857f76"; g.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < 20; j++) for (let i = -1; i < 11; i++) { const x = i * bw + (j % 2 ? bw / 2 : 0), y = j * bh, c = R();
      g.fillStyle = c < 0.7 ? vary("#aaa398", R, 0.05) : c < 0.88 ? vary("#a98c76", R, 0.05) : vary("#9a958c", R, 0.05);
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6); g.fillStyle = "rgba(255,248,232,0.22)"; g.fillRect(x + 3, y + 3, bw - 6, 4); }
    for (let i = 0; i < 22; i++) { const x = R() * 1024, y = R() * 1024, r = 50 + R() * 120, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(150,118,84,0.35)"); gr.addColorStop(1, "rgba(150,118,84,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 60; i++) { const x = R() * 1024, y = R() * 1024; g.save(); g.translate(x, y); g.rotate(R() * 6.3); g.fillStyle = R() < 0.5 ? "#b8863a" : "#8a6a2a";
      g.beginPath(); g.ellipse(0, 0, 14, 5, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(60,40,20,0.4)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke(); g.restore(); } });
  pav.repeat.set(60 / 2, (2 * laneHalf + 0.6) / 2);
  const earth = tex(512, 512, (g) => { const R = rnd(9); g.fillStyle = "#9c7a58"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? "#8a6a4a" : "#b08c66"; g.beginPath(); g.ellipse(R() * 512, R() * 512, 2 + R() * 4, 1.5 + R() * 3, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(96,130,60,0.5)"; const x = R() * 512, y = R() * 512; for (let k = 0; k < 6; k++) g.fillRect(x + k * 2, y - k % 3 * 3, 1.5, 6); } });
  earth.repeat.set(40, 40);
  const g = new THREE.Group();
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(60, 2 * laneHalf + 0.6), new THREE.MeshStandardMaterial({ map: pav, roughness: 0.9 })); lane.rotation.x = -Math.PI / 2; lane.position.y = 0.004;
  const kerb = new Builder(); for (const z of [-laneHalf - 0.3, laneHalf + 0.3]) kerb.box(60, 0.08, 0.14, mt("#b8b2a6"), 0, 0.03, z, 0.01);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: earth, roughness: 0.97 })); dirt.rotation.x = -Math.PI / 2;
  const far = new THREE.Mesh(new THREE.RingGeometry(55, 900, 48), mt("#7e9a52")); far.rotation.x = -Math.PI / 2; far.position.y = -0.02;
  [lane, dirt, far].forEach((m) => { m.receiveShadow = true; }); g.add(dirt, lane, far, kerb.done());
  g.userData.noInk = true; return g;
};

/** RUKO: two-storey shophouse, coloured walls, red clay-tile roof, rolling shutter below, balcony and windows above, a shop sign */
export const ruko = (B: Builder, x: number, z: number, w: number, d: number, seed: number, faceZ: 1 | -1, label?: string): THREE.Object3D | null => {
  const R = rnd(seed), walls = ["#9fd4c0", "#f2d36b", "#f4b48a", "#bcd8f0", "#f1e6d0", "#e9c3d6"], wall = mt(vary(walls[seed % walls.length], R, 0.04));
  const h1 = 3.1, h2 = 2.8, H = h1 + h2, fz = z + faceZ * (d / 2 + 0.012), rot = faceZ > 0 ? 0 : Math.PI;
  B.box(w, H, d, wall, x, H / 2, z, 0.03);
  B.box(w + 0.02, 0.22, d + 0.02, mt("#e9e3d6"), x, h1, z, 0.01);                                   // floor band
  // ground floor: rolling shutter half up, dark shop inside, goods stacked
  B.box(w * 0.86, h1 * 0.78, 0.03, mt("#3a3230"), x, h1 * 0.39, fz, 0);
  B.box(w * 0.86, h1 * 0.26, 0.05, paintedMetal("#a6adb4", { rough: 0.5, metal: 0.4 }), x, h1 * 0.66, fz + faceZ * 0.02, 0.005);
  for (let i = 0; i < 4; i++) B.box(0.5, 0.4, 0.4, mt(vary(["#d8572e", "#2f62c9", "#e9b83a", "#5f8f2a"][i], R, 0.06)), x - w * 0.3 + i * w * 0.2, 0.2, fz - faceZ * 0.25, 0.02);
  // upper floor: balcony slab, railing, two windows with green shutters
  B.box(w, 0.1, 0.9, mt("#d8d2c4"), x, h1 + 0.1, fz + faceZ * 0.45, 0.01);
  for (let i = 0; i <= 12; i++) B.cyl(0.018, 0.85, paintedMetal("#2f5a3a"), x - w / 2 + 0.1 + (i * (w - 0.2)) / 12, h1 + 0.55, fz + faceZ * 0.86);
  B.box(w, 0.05, 0.05, paintedMetal("#2f5a3a"), x, h1 + 0.98, fz + faceZ * 0.86, 0.01);
  for (const dx of [-0.25, 0.25]) { B.box(0.9, 1.3, 0.03, mt("#2c3a48"), x + w * dx, h1 + 1.35, fz, 0); B.box(0.46, 1.36, 0.04, mt("#3f8a5a"), x + w * dx - 0.68, h1 + 1.35, fz + faceZ * 0.01, 0.01); B.box(0.46, 1.36, 0.04, mt("#3f8a5a"), x + w * dx + 0.68, h1 + 1.35, fz + faceZ * 0.01, 0.01); }
  // roof: red clay tiles (paintedWood with narrow "planks" reads as tile rows), with an overhang to the lane
  const tile = paintedWood({ base: vary("#b8492a", R, 0.06), width: 0.12, metres: 1.2, grain: 0, edge: 0.35, seamWidth: 0.018, variation: 0.08 });
  const s = 0.45, half = d / 2 + 0.6, L = half / Math.cos(s);
  B.box(w + 0.3, 0.07, L, tile, x, H + Math.sin(s) * L / 2, z - half / 2, 0.01, [-s, 0, 0]);
  B.box(w + 0.3, 0.07, L, tile, x, H + Math.sin(s) * L / 2, z + half / 2, 0.01, [s, 0, 0]);
  if (!label) return null;
  const sg = sign(label, Math.min(w * 0.8, 3.2), 0.55, "#1f6f4a", "#fff4d6"); sg.position.set(x, h1 - 0.12, fz + faceZ * 0.06); sg.rotation.y = rot; return sg;
};

/** coconut palm: a curved trunk in rings and drooping fronds */
export const palm = (B: Builder, x: number, z: number, s: number, seed: number) => {
  const R = rnd(seed), trunk = mt("#8a6a48"), ring = mt("#6e5236"), frond = mt(vary("#4f9a3a", R, 0.08), 0.05, { side: THREE.DoubleSide }), frond2 = mt(vary("#6fb04a", R, 0.08), 0.05, { side: THREE.DoubleSide });
  const lean = (R() - 0.5) * 0.5, n = 10, H = 6.5 * s; let px = x, py = 0, pz = z;
  for (let i = 0; i < n; i++) { const t = i / n, ang = lean * t * t, seg = H / n, nx = px + Math.sin(ang) * seg, ny = py + Math.cos(ang) * seg;
    B.cyl(0.17 * s * (1 - 0.3 * t), seg * 1.02, trunk, (px + nx) / 2, (py + ny) / 2, pz, [0, 0, -ang], 10, 0.15 * s * (1 - 0.3 * t)); B.cyl(0.18 * s * (1 - 0.3 * t), 0.05, ring, nx, ny, pz, [0, 0, -ang], 10); px = nx; py = ny; }
  B.ball(0.3 * s, mt("#5a7a2a"), px, py, pz);
  for (let i = 0; i < 4; i++) B.ball(0.12 * s, mt("#6a8a2a"), px + 0.18 * s * Math.cos(i * 1.6), py - 0.15 * s, pz + 0.18 * s * Math.sin(i * 1.6));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + R() * 0.4, dr = 0.35 + R() * 0.35, L = 2.6 * s;
    B.at([px, py, pz], [0, -a, 0], 1, () => B.at([0, 0, 0], [0, 0, -dr], 1, () => {
      B.put(new THREE.SphereGeometry(1, 16, 6), i % 2 ? frond : frond2, [L * 0.5, -L * 0.12, 0], [0, 0, -0.25], [L * 0.52, 0.03 * s, 0.32 * s]); })); }
};
/** banana plant: short soft trunk and big broad leaves */
export const banana = (B: Builder, x: number, z: number, s: number, seed: number) => {
  const R = rnd(seed), leaf = mt(vary("#5aa83e", R, 0.08), 0.1, { side: THREE.DoubleSide }), stem = mt("#8fb06a");
  B.cyl(0.12 * s, 1.6 * s, stem, x, 0.8 * s, z, [0, 0, 0], 10, 0.09 * s);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + R(), up = 0.5 + R() * 0.6, L = 1.4 * s;
    B.at([x, 1.55 * s, z], [0, -a, 0], 1, () => B.at([0, 0, 0], [0, 0, up], 1, () => B.put(new THREE.SphereGeometry(1, 14, 6), leaf, [L * 0.55, 0, 0], [0.3, 0, 0], [L * 0.6, 0.02 * s, 0.26 * s]))); }
};
/** gapura: two brick pillars with little tiled caps, a beam and the green PASAR sign */
export const gapura = (x: number, label: string) => { const B = new Builder(), brick = paintedWood({ base: "#b8573a", width: 0.09, metres: 0.9, grain: 0, seamWidth: 0.012, edge: 0.2, len: 0.24, nails: false });
  for (const z of [-2.7, 2.7]) { B.box(0.6, 4.4, 0.6, brick, x, 2.2, z, 0.02); B.box(0.8, 0.14, 0.8, mt("#e9e3d6"), x, 4.45, z, 0.02); B.put(new THREE.ConeGeometry(0.62, 0.6, 4), mt("#b8492a"), [x, 4.82, z], [0, Math.PI / 4, 0]); }
  B.box(0.4, 0.5, 5.6, mt("#e9e3d6"), x, 4.0, 0, 0.02);
  const g = B.done(); const s = sign(label, 3.0, 0.8, "#1f6f4a", "#fff4d6"); s.position.set(x + 0.22, 4.0, 0); s.rotation.y = Math.PI / 2; g.add(s);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
/** green hills and a far volcano, blue in the haze */
export const greenHills = () => { const g = new THREE.Group(), R = rnd(77);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + R() * 0.3, d = 240 + R() * 140, s = 50 + R() * 60;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mt(vary(i % 2 ? "#5f8f44" : "#6f9a4e", R, 0.06)));
    m.scale.set(s * 1.8, s * (0.22 + 0.18 * R()), s); m.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); g.add(m); }
  const v = new THREE.Mesh(new THREE.ConeGeometry(300, 170, 28, 1, true), mt("#5f7a6a")); v.position.set(-640, 70, 160); g.add(v);
  g.userData.noInk = true; return g; };
/** tampah: a round flat woven tray on the table, with a pile of produce */
export const tampah = (B: Builder, x: number, y: number, z: number, r: number, fill: "tomato" | "eggplant" | "chili" | "greens" | "wilted", seed: number) => {
  const R = rnd(seed), weave = paintedWood({ base: "#d4a85e", metres: 0.3, width: 0.02, grain: 0.2, variation: 0.12 });
  B.put(new THREE.CylinderGeometry(r, r * 0.96, 0.03, 28), weave, [x, y + 0.015, z]); B.put(new THREE.TorusGeometry(r, 0.014, 6, 32), mt("#9a6f34"), [x, y + 0.03, z], [Math.PI / 2, 0, 0]);
  const n = fill === "greens" || fill === "wilted" ? 7 : 12;
  for (let i = 0; i < n; i++) { const a = R() * 6.28, dd = r * 0.7 * Math.sqrt(R()), px = x + dd * Math.cos(a), pz = z + dd * Math.sin(a), py = y + 0.03 + (1 - dd / r) * 0.04;
    if (fill === "tomato") B.ball(0.04, mt(vary("#e33b2a", R, 0.05), 0.45), px, py + 0.035, pz, [1, 0.85, 1]);
    else if (fill === "eggplant") B.ball(0.05, mt(vary("#6b2f8f", R, 0.04), 0.55), px, py + 0.045, pz, [2.2, 0.9, 0.9]);
    else if (fill === "chili") B.put(new THREE.CapsuleGeometry(0.012, 0.07, 3, 6), mt(R() < 0.5 ? "#d92a1e" : "#3f9a3a", 0.5), [px, py + 0.015, pz], [Math.PI / 2, R() * 3, 0]);
    else if (fill === "wilted") B.ball(0.08, mt(vary("#9a9a46", R, 0.1)), px, py + 0.02, pz, [1.5, 0.25, 1.1]);   // limp, flattened, yellowed
    else B.ball(0.07, mt(vary("#4f9a3a", R, 0.08)), px, py + 0.05, pz, [1.2, 0.6, 1]); }
};
/** a bunch of bananas hanging from a string (origin = the hook) */
export const bananaBunch = (B: Builder, x: number, y: number, z: number, seed: number) => {
  const R = rnd(seed), peel = mt(vary("#f2c63a", R, 0.05), 0.2), tip = mt("#5a4a2a");
  B.cyl(0.006, 0.3, mt("#c9a46a"), x, y - 0.15, z); B.cyl(0.025, 0.35, mt("#7a8a3a"), x, y - 0.45, z);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + k * 0.4, yy = y - 0.34 - k * 0.08;
    B.at([x + 0.04 * Math.cos(a), yy, z + 0.04 * Math.sin(a)], [0, -a, 0.9 + R() * 0.2], 1, () => { B.put(new THREE.CapsuleGeometry(0.022, 0.13, 3, 8), peel, [0.08, 0, 0], [0, 0, Math.PI / 2 - 0.4]); B.ball(0.012, tip, 0.16, 0.03, 0); }); }
};
