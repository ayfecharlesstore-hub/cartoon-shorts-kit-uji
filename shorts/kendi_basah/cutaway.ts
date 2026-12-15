// Kendi Basah · THE CUT-AWAY KENDI (panels 15-17): the back half of both pots, with flat cut faces: clay wall with pores,
// the wet sand ring, the small pot's wall and the vegetables inside. Water beads cross the wall through the pores, leave the
// outer skin as vapour, and carry the heat (orange) out of the small pot. Everything a pure function of the frame.
// Origin at the kendi's foot; the cut plane is local z = 0, facing +z (turn the group to face the camera).
import * as THREE from "three";
import { mt, COL } from "./market";
import { haloTex } from "./lights";
import { KENDI, kendiRadius, INNER } from "./layout";

const WALL = 0.035, IWALL = 0.025;
const hash = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** a closed outline between r = a(y) and r = b(y) for y in [y0, y1], on side s (+1 right, −1 left), as a flat face at z = 0 */
const band = (a: (y: number) => number, b: (y: number) => number, y0: number, y1: number, s: number, n = 24) => {
  const sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / n; const x = s * a(y); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  for (let i = n; i >= 0; i--) { const y = y0 + ((y1 - y0) * i) / n; sh.lineTo(s * b(y), y); } return new THREE.ShapeGeometry(sh); };

export const mountCutaway = (root: THREE.Object3D) => {
  const g = new THREE.Group(), H = KENDI.height, R = (y: number) => kendiRadius(y), Ri = (y: number) => R(y) - WALL;
  const ib = INNER.base, ih = INNER.height, Ir = (y: number) => INNER.radius(y - ib), Iri = (y: number) => Ir(y) - IWALL;
  // half shells (back half, z ≤ 0)
  const prof: THREE.Vector2[] = []; for (let i = 0; i <= 28; i++) { const y = (i / 28) * H; prof.push(new THREE.Vector2(R(y), y)); }
  const clay = new THREE.MeshStandardMaterial({ color: COL.terracotta, roughness: 0.8, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 32, Math.PI / 2, Math.PI), clay));
  const ip: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const y = ib + (i / 16) * ih; ip.push(new THREE.Vector2(Ir(y), y)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(ip, 24, Math.PI / 2, Math.PI), mt("#d8814c", 0.1, { side: THREE.DoubleSide })));
  // cut faces: outer wall (darker clay, with pores), sand, small pot wall, the floor of sand under it, the air inside (cool or warm tint)
  const wallFace = mt("#a8532c"), sandFace = mt(COL.sand), iFace = mt("#c9703e");
  const inside = new THREE.MeshBasicMaterial({ color: "#ffb070", transparent: true, opacity: 0.0, depthWrite: false });
  for (const s of [-1, 1]) {
    g.add(new THREE.Mesh(band(R, Ri, 0.02, H, s), wallFace));
    g.add(new THREE.Mesh(band(Ri, (y) => Ir(y), ib, ib + ih, s), sandFace));
    g.add(new THREE.Mesh(band((y) => Ir(y), Iri, ib, ib + ih, s), iFace));
    g.add(new THREE.Mesh(band(Iri, () => 0, ib + 0.03, ib + ih, s), inside));
  }
  g.add(new THREE.Mesh(band(Ri, () => 0, 0.02, ib, 1), sandFace), new THREE.Mesh(band(Ri, () => 0, 0.02, ib, -1), sandFace));
  // pores: little dark dots on the wall's cut face
  const pores = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0055, 8), mt("#5a2a14"), 90); { const M = new THREE.Matrix4(); let n = 0;
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, y = 0.08 + (H - 0.16) * hash(i), x = s * (Ri(y) + WALL * (0.2 + 0.6 * hash(i + 50))); M.makeTranslation(x, y, 0.002); pores.setMatrixAt(n++, M); } }
  g.add(pores);
  // vegetables inside the small pot (tomatoes, an eggplant), cut in half too: just front halves of spheres
  const veg = new THREE.Group(); for (const [x, y, r, c] of [[-0.06, ib + 0.12, 0.06, COL.tomato], [0.07, ib + 0.15, 0.055, COL.tomato], [0.0, ib + 0.3, 0.06, COL.eggplant], [-0.05, ib + 0.42, 0.05, COL.tomato]] as const) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, 0, Math.PI), mt(c, 0.45)); m.position.set(x, y, -0.01); m.scale.set(1, c === COL.eggplant ? 1.8 : 1, 0.6); veg.add(m); }
  g.add(veg);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.noInk = !!(o as THREE.Mesh).geometry.type.includes("Shape") || o === pores; } });

  // ---- moving parts: water beads (blue) crossing the wall, vapour wisps (white) leaving it, heat (orange) carried out ----
  const beadM = new THREE.MeshStandardMaterial({ color: "#58b8ff", emissive: new THREE.Color("#2a8adf"), emissiveIntensity: 0.6, roughness: 0.1 });
  const beads = Array.from({ length: 26 }, (_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), beadM); b.userData.i = i; g.add(b); return b; });
  const spr = (c: string) => new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const vapour = Array.from({ length: 18 }, (_, i) => { const s = spr("#ffffff"); s.userData.i = i; g.add(s); return s; });
  const heat = Array.from({ length: 16 }, (_, i) => { const s = spr("#ff8a2a"); s.userData.i = i; g.add(s); return s; });
  root.add(g); g.visible = false;

  return {
    group: g,
    /** k: { beads: 0-1 (water crossing the wall), vapour: 0-1, heat: 0-1, cool: 0-1 (tint inside: warm → cool) } */
    update: (F: number, cam: THREE.Camera, on: boolean, k: { beads: number; vapour: number; heat: number; cool: number }) => {
      g.visible = on; if (!on) return;
      g.position.set(KENDI.at[0], 0, KENDI.at[1]); g.rotation.y = Math.atan2(cam.position.x - KENDI.at[0], cam.position.z - KENDI.at[1]);
      const t = F / 30;
      inside.color.set("#ffb070").lerp(new THREE.Color("#7fd0ff"), k.cool); inside.opacity = 0.18 + 0.12 * Math.max(k.heat, k.cool);
      beads.forEach((b) => { const i = b.userData.i as number, s = i % 2 ? 1 : -1, ph = (t * 0.45 + hash(i)) % 1, y = 0.12 + (H * 0.7) * hash(i + 9);
        const x0 = Iri(y) + 0.02, x1 = R(y) + 0.004; b.visible = k.beads > 0.01 && y < ib + ih; b.position.set(s * (Ir(y) + 0.01 + (x1 - Ir(y)) * Math.min(1, ph * 1.25)), y + 0.01 * Math.sin(ph * 9 + i), 0.012); void x0;
        b.scale.setScalar(k.beads * (ph > 0.8 ? 1 - (ph - 0.8) * 5 * k.vapour : 1)); });
      vapour.forEach((v) => { const i = v.userData.i as number, s = i % 2 ? 1 : -1, ph = (t * 0.35 + hash(i + 3)) % 1, y = 0.2 + 0.55 * hash(i + 21);
        v.position.set(s * (R(y) + 0.02 + 0.25 * ph), y + 0.18 * ph, 0.02); const sz = 0.05 + 0.12 * ph; v.scale.set(sz, sz, sz); (v.material as THREE.SpriteMaterial).opacity = k.vapour * 0.55 * Math.sin(Math.PI * ph); });
      heat.forEach((h) => { const i = h.userData.i as number, s = i % 2 ? 1 : -1, ph = (t * 0.3 + hash(i + 40)) % 1, y = ib + 0.1 + 0.4 * hash(i + 60);
        h.position.set(s * (0.05 + (R(y) + 0.12) * ph), y + 0.1 * ph, 0.03); const sz = 0.07 + 0.05 * Math.sin(Math.PI * ph); h.scale.set(sz, sz, sz); (h.material as THREE.SpriteMaterial).opacity = k.heat * 0.7 * Math.sin(Math.PI * ph); });
    },
  };
};
