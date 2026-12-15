// Kendi Basah · MOVING PROPS (three.js): everything that moves besides the characters, each a pure function of the frame.
//   const A = mountAnim(W);  every frame (after the characters' poses are known):  A.update(F, cam)
// The numbers (where the hand is, when the lid opens, when the eggplant falls) come from acting.ts, the same functions the poses use.
import * as THREE from "three";
import { mt, COL } from "./market";
import { haloTex } from "./lights";
import { gayungAt, fanAt, eggplantAt, lidAngle, LID_OPEN, EGG_DROP, kendiState, isNight, tomatoAt, lidAt, shineEggAt, gayung2At, CUTAWAY, QUEUE } from "./acting";
import { mountCutaway } from "./cutaway";
import { kendi as makeKendi, gayung as makeGayung } from "./market";
import { KENDI, kendiRadius, CHEST, STALLS_BG, KENDI2_AT } from "./layout";
import type { World } from "./world";

const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const hash = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export const mountAnim = (W: World) => {
  const root = W.root;
  // ---- water from the gayung into the kendi: a thin tapered stream + falling beads + a ring of splash on the sand ----
  const waterM = new THREE.MeshStandardMaterial({ color: "#9fdcff", roughness: 0.05, transparent: true, opacity: 0.75, emissive: new THREE.Color("#5fb8ff"), emissiveIntensity: 0.25 });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 1, 10, 1, true), waterM); stream.userData.noInk = true; root.add(stream);
  const beads = Array.from({ length: 8 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), waterM); root.add(b); return b; });
  const splash = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.06, 20), new THREE.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: 0.8, depthWrite: false })); splash.rotation.x = -Math.PI / 2; root.add(splash);
  // ---- one big drop that slides down the kendi's wall towards the camera and falls (macro shot) ----
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), new THREE.MeshStandardMaterial({ color: "#d8efff", roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.85 })); root.add(drop);
  // ---- the fan (kipas bambu) in trader 1's hand ----
  const fan = new THREE.Group(); { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.24), mt("#d4a85e", 0, { side: THREE.DoubleSide })); f.position.y = 0.16; fan.add(f);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), mt(COL.bamboo)); h.position.y = -0.02; fan.add(h); fan.traverse((o) => { o.castShadow = true; }); } root.add(fan);
  // ---- the limp eggplant (two bulbs that bend at the middle) ----
  const egg = new THREE.Group(), eggM = mt("#7a4a8a", 0.5), lo = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), eggM), hi = new THREE.Group(), hiB = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), eggM), cap = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.04, 8), mt("#3c7a2e"));
  lo.scale.set(1, 1.35, 1); hiB.scale.set(1, 1.3, 1); hiB.position.y = 0.05; cap.position.y = 0.1; cap.rotation.x = Math.PI; hi.add(hiB, cap); hi.position.y = 0.04; egg.add(lo, hi); egg.traverse((o) => { o.castShadow = true; }); root.add(egg);
  // ---- a wilted leaf that drops off the greens tray of the first background stall on "layu" ----
  const st = STALLS_BG[0], leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), mt("#8a9a3a", 0.05, { side: THREE.DoubleSide })); leaf.scale.set(0.07, 0.006, 0.03); leaf.castShadow = true; root.add(leaf);
  const leafFrom: [number, number, number] = [st.at[0] + 0.65, st.tableH + 0.09, st.at[1] - 0.4];
  // ---- cold mist out of the ice chest: soft sprites drifting up and fading ----
  const mistM = (o: number) => new THREE.SpriteMaterial({ map: haloTex(), color: "#e8f6ff", transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const mist = Array.from({ length: 14 }, (_, i) => { const s = new THREE.Sprite(mistM(0)); s.userData.i = i; root.add(s); return s; });
  // ---- flies over the wilted tray (tiny dark dots on loops) ----
  const flies = Array.from({ length: 3 }, () => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), mt("#1a1210")); root.add(f); return f; });

  // ---- night: the pelita (oil lamp) on the ground by the kendi, its warm light, and the sack of sand ----
  const lampAt = new THREE.Vector3(KENDI.at[0] + 0.55, 0, KENDI.at[1] + 0.45);
  const pelita = new THREE.Group(); { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.1, 14), mt("#8a5a32", 0.3)); body.position.y = 0.05;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.06, 8), mt("#5a3a22")); neck.position.y = 0.13; pelita.add(body, neck); pelita.traverse((o) => { o.castShadow = true; }); }
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd27a" })); flame.scale.set(1, 1.9, 1); flame.position.y = 0.19; flame.userData.noInk = true; pelita.add(flame);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffb24a", transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.setScalar(0.7); glow.position.y = 0.19; pelita.add(glow);
  const lampLight = new THREE.PointLight("#ffab4a", 0, 4.5, 1.6); lampLight.position.y = 0.3; lampLight.castShadow = false; pelita.add(lampLight);
  pelita.position.copy(lampAt); root.add(pelita);
  const sack = new THREE.Group(); { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mt("#cfae7a")); s.scale.set(1, 1.1, 0.85); s.position.y = 0.22; const top = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), mt(COL.sand)); top.rotation.x = -Math.PI / 2; top.position.y = 0.42; sack.add(s, top); sack.traverse((o) => { o.castShadow = true; }); }
  sack.position.set(KENDI.at[0] + 0.05, 0, KENDI.at[1] - 0.6); root.add(sack);
  // what the gayung holds: a disc of water or sand in the bowl; the sand stream
  const fill = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mt("#9fdcff", 0.6)); fill.rotation.x = -Math.PI / 2; fill.position.y = -0.02; W.gayung.add(fill);
  const sandM = mt(COL.sand), sandStream = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, 1, 8, 1, true), sandM); sandStream.userData.noInk = true; root.add(sandStream);
  const grains = Array.from({ length: 10 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), sandM); root.add(b); return b; });
  const henHome = W.hens.map((h) => h.position.clone());
  // ---- panels 9-21 ----
  const cut = mountCutaway(root);
  // the chest melting and flooding: water inside rising, a puddle spreading out of it, limp eggplants floating
  const ices = W.chest.userData.ice as THREE.Mesh[], ice0 = ices.map((m) => m.scale.clone());
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(CHEST.w - 0.1, CHEST.d - 0.1), new THREE.MeshStandardMaterial({ color: "#8fd0f0", roughness: 0.05, transparent: true, opacity: 0.8 })); pool.rotation.x = -Math.PI / 2; W.chest.add(pool);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: "#8fc8e8", roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.75, depthWrite: false })); puddle.rotation.x = -Math.PI / 2; puddle.userData.noInk = true; root.add(puddle);
  const floaters = [0, 1, 2].map((i) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mt("#7a4a8a", 0.5)); e.scale.set(2.2, 0.8, 0.9); e.position.set(-0.3 + i * 0.28, 0, 0.05 * (i - 1)); e.rotation.y = i * 0.9; W.chest.add(e); return e; });
  // the fresh tomato, the cloth lid, the shining eggplant (+ sparkles), sweat drops, sparkle sprites
  const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), mt(COL.tomato, 0.7)); tomato.scale.set(1, 0.88, 1); tomato.castShadow = true; root.add(tomato);
  const tStem = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.02, 6), mt("#2f7a2c")); tStem.position.y = 0.045; tomato.add(tStem);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(KENDI.mouth + 0.04, KENDI.mouth + 0.05, 0.025, 28), mt("#d9c7a0")); lid.castShadow = true; root.add(lid);
  const shine = new THREE.Group(); { const a1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mt(COL.eggplant, 0.9)); a1.scale.set(1, 1.5, 1); const a2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), mt(COL.eggplant, 0.9)); a2.position.y = 0.08; a2.scale.set(1, 1.3, 1);
    const cp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.05, 8), mt("#3c7a2e")); cp.position.y = 0.15; cp.rotation.x = Math.PI; shine.add(a1, a2, cp); shine.traverse((o) => { o.castShadow = true; }); } root.add(shine);
  const sparkM = () => new THREE.SpriteMaterial({ map: haloTex(), color: "#fff6d0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const sparks = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(sparkM()); s.userData.i = i; root.add(s); return s; });
  const sweat = Array.from({ length: 4 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshStandardMaterial({ color: "#bfe6ff", roughness: 0.05, transparent: true, opacity: 0.85 })); s.scale.set(1, 1.5, 1); s.userData.i = i; root.add(s); return s; });
  // panel 21: the merchant's borrowed kendi and his gayung, with its stream
  const K2 = makeKendi(1); K2.position.set(KENDI2_AT[0], 0, KENDI2_AT[1]); root.add(K2);
  const gy2 = makeGayung(); root.add(gy2);
  const stream2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 1, 10, 1, true), waterM); stream2.userData.noInk = true; root.add(stream2);
  // panel 20: dust over the queue and birds overhead
  const dust = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#e8d2a8", transparent: true, opacity: 0, depthWrite: false, fog: false })); s.userData.i = i; root.add(s); return s; });
  const birds = Array.from({ length: 5 }, (_, i) => { const b = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.06), mt("#2a2020")); w.position.x = s * 0.1; w.rotation.z = s * 0.35; b.add(w); } b.userData.i = i; root.add(b); return b; });
  const ease = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

  const v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return {
    lampAt,
    update: (F: number, cam: THREE.Camera, hands: { hero?: THREE.Vector3; heroL?: THREE.Vector3; heroHead?: THREE.Vector3; trader1?: THREE.Vector3; merchant?: THREE.Vector3 }) => {
      const t = F / 30;
      // gayung: in the hero's hand (the hand ball's world position), bowl towards the kendi, tilted by the pour
      const g = gayungAt(F), gy = W.gayung, hp = hands.hero ?? new THREE.Vector3(...g.hand);
      // local +x (the handle) points back at the hero: rotation.y = atan2(tk.z, −tk.x); +z tilt lowers the bowl's lip (−x) to pour
      const dir = Math.atan2(g.toKendi[1], -g.toKendi[0]);
      if (g.held) { gy.position.copy(hp).add(new THREE.Vector3(g.toKendi[0] * 0.2, -0.02, g.toKendi[1] * 0.2)); gy.rotation.set(0, dir, 0); gy.rotateZ(1.1 * g.pour); }
      else { gy.position.set(g.hand[0], 0.07, g.hand[2]); gy.rotation.set(0, dir + 0.8, 0); }
      fill.visible = g.load !== "none"; (fill.material as THREE.MeshStandardMaterial).color.set(g.load === "sand" ? COL.sand : "#9fdcff");
      // stream from the lip of the bowl to the sand in the kendi's mouth
      const ks = kendiState(F), lip = gy.localToWorld(v.set(-0.07, 0.0, 0)).clone(), bottom = new THREE.Vector3(lip.x, KENDI.height - 0.07 - (1 - ks.sand) * 0.45, lip.z), L = Math.max(0.01, lip.y - bottom.y);
      const on = g.pour > 0.35 && g.load === "water" && g.held, sandOn = g.pour > 0.35 && g.load === "sand";
      sandStream.visible = sandOn; sandStream.position.copy(lip).add(bottom).multiplyScalar(0.5); sandStream.scale.set(1, L, 1);
      grains.forEach((b, i) => { const q = ((t * 2.0 + i / grains.length) % 1); b.visible = sandOn; b.position.set(lip.x + 0.015 * Math.sin(i * 5 + t * 7), lip.y - q * L, lip.z + 0.015 * Math.cos(i * 3 + t * 5)); });
      // the kendi: carried small pot, sand level, wetness, no vegetables at night
      if (ks.carried) W.kendi.setBuild({ inner: new THREE.Vector3(ks.carried[0] - KENDI.at[0], ks.carried[1], ks.carried[2] - KENDI.at[1]), sand: ks.sand, veg: ks.veg });
      else W.kendi.setBuild({ inner: ks.inner, sand: ks.sand, veg: ks.veg });
      W.kendi.setWet(ks.wet);
      // night props
      const night = isNight(F); pelita.visible = night; sack.visible = night; lampLight.intensity = night ? 2.2 * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3)) : 0;
      flame.scale.set(1, 1.9 + 0.25 * Math.sin(t * 19), 1); glow.material.opacity = 0.65 + 0.15 * Math.sin(t * 17);
      stream.visible = on; stream.position.copy(lip).add(bottom).multiplyScalar(0.5); stream.scale.set(0.6 + 0.6 * g.pour, L, 0.6 + 0.6 * g.pour);
      beads.forEach((b, i) => { const k = ((t * 2.4 + i / beads.length) % 1); b.visible = on; b.position.set(lip.x + 0.01 * Math.sin(i * 3 + t * 9), lip.y - k * L, lip.z + 0.01 * Math.cos(i * 2 + t * 7)); });
      splash.visible = on; splash.position.set(bottom.x, bottom.y + 0.004, bottom.z); const sp = 1 + 0.4 * Math.sin(t * 20); splash.scale.set(sp, sp, sp);
      // the big drop: slides from the belly down the wall on the camera side, falls, repeats every 40 f
      const k = KENDI.at, ca = Math.atan2(cam.position.x - k[0], cam.position.z - k[1]) + 0.25, cyc = (((F - 1166 + 30) % 40) + 40) % 40 / 40, y = cyc < 0.75 ? KENDI.height * (0.62 - 0.5 * ease(cyc / 0.75)) : Math.max(0.0, KENDI.height * 0.12 - 2.5 * (cyc - 0.75));
      const r = kendiRadius(Math.min(KENDI.height, Math.max(0, y))) + 0.008 + (cyc >= 0.75 ? 0.03 * (cyc - 0.75) * 4 : 0);
      drop.position.set(k[0] + r * Math.sin(ca), y + 0.01, k[1] + r * Math.cos(ca)); drop.scale.set(1, cyc < 0.75 ? 1.3 : 1.6, 1); drop.visible = y > 0.012 && kendiState(F).wet > 0.8;
      // fan in trader 1's hand, waving
      const f = fanAt(F); fan.visible = f.on; if (hands.trader1) fan.position.copy(hands.trader1); fan.rotation.set(0.2, 0.6, 0.45 * f.k);
      // eggplant: in her hand, drooping, then falling and tumbling to the ground
      const e = eggplantAt(F); egg.visible = e.visible;
      if (e.visible) { if (e.held && hands.trader1) egg.position.copy(hands.trader1).add(v.set(0, 0.05, 0.02)); else egg.position.set(...e.pos);
        egg.rotation.set(0.3 + e.spin, 0.2, -0.2 - 0.8 * e.spin); hi.rotation.z = 1.25 * e.droop; if (F > EGG_DROP + 12) { egg.rotation.set(Math.PI / 2, 0.4, 0.2); egg.position.y = 0.045; } }
      // leaf: off the tray on "layu" (f274), see-saws down to the ground
      const lf = Math.max(0, F - 274) / 30; leaf.position.set(leafFrom[0] + 0.05 * Math.sin(lf * 6), Math.max(0.01, leafFrom[1] - 0.45 * lf), leafFrom[2] + 0.15 * lf); leaf.rotation.set(0.6 * Math.sin(lf * 6), 0, 0.4 * Math.sin(lf * 6 + 1));
      // lid of the ice chest + mist once it is open
      (W.chest.userData.lid as THREE.Object3D).rotation.x = -lidAngle(F);
      const open = ease((F - LID_OPEN[0]) / (LID_OPEN[1] - LID_OPEN[0]));
      mist.forEach((s) => { const i = s.userData.i as number, ph = (t * 0.35 + hash(i)) % 1, a = hash(i + 7) * 6.28, rr = 0.25 * hash(i + 3);
        s.position.set(CHEST.at[0] + rr * Math.cos(a), CHEST.h + 0.02 + 0.5 * ph, CHEST.at[1] + rr * Math.sin(a) * 0.6);
        const sz = 0.18 + 0.35 * ph; s.scale.set(sz, sz, sz); (s.material as THREE.SpriteMaterial).opacity = open * 0.32 * Math.sin(Math.PI * ph); });
      flies.forEach((fl, i) => { const a = t * (2.2 + i * 0.7) + i * 2; fl.position.set(leafFrom[0] - 0.2 + 0.14 * Math.cos(a), leafFrom[1] + 0.2 + 0.05 * Math.sin(a * 1.7), leafFrom[2] + 0.12 * Math.sin(a)); });
      // hens peck now and then
      W.hens.forEach((h, i) => { const p = Math.max(0, Math.sin(t * 2.2 + i * 2.1)) ** 6, run = Math.max(0, F - 790 - 4 * i) / 30;
        h.visible = !isNight(F); h.rotation.z = run > 0 ? 0.15 * Math.sin(F * 1.3) : -0.5 * p; h.position.copy(henHome[i]);
        if (run > 0 && F < 854) { h.position.x += 2.6 * run; h.position.z += (i ? 0.6 : -0.4) * run; h.position.y = 0.04 * Math.abs(Math.sin(F * 0.9)); h.rotation.y = i ? 0.2 : -0.2; } });
      // ---- panels 9-21 ----
      const cutOn = F >= CUTAWAY[0] && F <= CUTAWAY[1]; W.kendi.visible = !cutOn; drop.visible = drop.visible && !cutOn;
      cut.update(F, cam, cutOn, { beads: ease((F - 1805) / 20), vapour: ease((F - 1935) / 20), heat: ease((F - 2060) / 15), cool: ease((F - 2090) / 25) });
      // chest: ice shrinks 1379-1470, water rises inside, spills from 1487 into a spreading puddle; limp eggplants float from 1487
      const melt = ease((F - 1390) / 80), flood = ease((F - 1480) / 40);
      ices.forEach((m, i) => { const s = Math.max(0.05, 1 - 0.9 * melt); m.scale.set(ice0[i].x * s, ice0[i].y * s, ice0[i].z * s); m.visible = s > 0.06; });
      pool.visible = melt > 0.02; pool.position.y = 0.12 + (CHEST.h - 0.14) * Math.min(1, melt * 0.8 + flood * 0.3);
      const dry = ease((F - 1700) / 80); puddle.visible = flood > 0.01 && dry < 0.99; const pr = (0.15 + 1.1 * flood) * (1 - 0.85 * dry); puddle.scale.set(pr * 1.3, pr, 1); puddle.position.set(CHEST.at[0] + 0.1, 0.006, CHEST.at[1] - CHEST.d / 2 - 0.25 * flood);
      floaters.forEach((e, i) => { e.visible = F >= 1487; e.position.y = pool.position.y + 0.01 * Math.sin(t * 2 + i); e.rotation.z = 0.15 * Math.sin(t * 1.5 + i); });
      // tomato: from the pot into his right hand
      const tm = tomatoAt(F); tomato.visible = tm.visible && !cutOn;
      if (tomato.visible) { if (F < 1585 || !hands.hero) tomato.position.set(...tm.inPot); else tomato.position.copy(hands.hero).add(v.set(0, 0.04, 0)); }
      // lid: on the mouth, then in his right hand
      const ld = lidAt(F); lid.visible = ld.visible; lid.position.set(...ld.pos); lid.rotation.set(0.9 * ld.q, 0, 0.3 * ld.q);
      if (ld.q > 0.01 && hands.hero) lid.position.copy(hands.hero).add(v.set(0, -0.02, 0));
      // shining eggplant: out of the pot into his left hand, with a burst of sparkles on "mengilap" (2486)
      const se = shineEggAt(F); shine.visible = se.visible; if (shine.visible) { if (F < 2440 || !hands.heroL) shine.position.set(...se.inPot); else shine.position.copy(hands.heroL).add(v.set(0, 0.03, 0)); shine.rotation.set(0, 0, 0.2); }
      sparks.forEach((s) => { const i = s.userData.i as number, k = Math.max(0, F - 2486 - i * 2), life = k / 18; const on2 = F >= 2486 && life < 1 && shine.visible;
        s.visible = on2; s.position.copy(shine.position).add(v.set(0.12 * Math.cos(i * 1.1), 0.08 + 0.12 * Math.sin(i * 1.3), 0.06)); const sz = 0.15 * Math.sin(Math.PI * life); s.scale.set(sz, sz, sz); (s.material as THREE.SpriteMaterial).opacity = 0.9; });
      // sweat on his brow (panel 17b)
      sweat.forEach((s) => { const i = s.userData.i as number, k = ((F - 2124 + i * 11) % 44) / 44; s.visible = F >= 2124 && F <= 2216 && !!hands.heroHead;
        if (s.visible) s.position.copy(hands.heroHead!).add(v.set(0.12 * (i % 2 ? 1 : -1) + 0.04 * i, -0.25 * k, 0.12)); });
      // borrowed kendi + gayung (panel 21, dawn)
      const dawn = F >= 2622; K2.visible = dawn; gy2.visible = dawn; stream2.visible = false;
      if (dawn) { const g2 = gayung2At(F), hp2 = hands.merchant ?? new THREE.Vector3(...g2.hand), dir2 = Math.atan2(g2.toKendi[1], -g2.toKendi[0]);
        gy2.position.copy(hp2).add(new THREE.Vector3(g2.toKendi[0] * 0.2, -0.02, g2.toKendi[1] * 0.2)); gy2.rotation.set(0, dir2, 0); gy2.rotateZ(1.1 * g2.pour);
        const lip2 = gy2.localToWorld(v.set(-0.07, 0, 0)).clone(), L2 = Math.max(0.01, lip2.y - (KENDI.height - 0.07));
        stream2.visible = g2.pour > 0.35; stream2.position.set(lip2.x, lip2.y - L2 / 2, lip2.z); stream2.scale.set(0.6 + 0.6 * g2.pour, L2, 0.6 + 0.6 * g2.pour); }
      // queue dust + birds
      const q = F >= QUEUE[0] && F <= QUEUE[1];
      dust.forEach((d) => { const i = d.userData.i as number, ph = (t * 0.25 + hash(i)) % 1; d.visible = q; d.position.set(0.2 - 10.8 * hash(i + 5), 0.1 + 0.6 * ph, -1.05 + 1.4 * (hash(i + 9) - 0.5)); const sz = 0.5 + 1.2 * ph; d.scale.set(sz, sz, sz); (d.material as THREE.SpriteMaterial).opacity = 0.35 * Math.sin(Math.PI * ph); });
      birds.forEach((b) => { const i = b.userData.i as number, k = (F - QUEUE[0]) / 30; b.visible = q; b.position.set(-2 - 3 * k - i * 0.8, 5.5 + 0.4 * i + 0.2 * Math.sin(k * 4 + i), -3 + i * 0.9); b.children.forEach((w, j) => { w.rotation.z = (j ? 1 : -1) * (0.35 + 0.4 * Math.sin(F * 0.9 + i)); }); });
      void up;
    },
  };
};
