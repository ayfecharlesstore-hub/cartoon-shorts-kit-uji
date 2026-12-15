// Kendi Basah · THE SHORT (block by block). Per frame: camera of the current shot → light, awnings → characters → moving props.
// Captions: 2-3 words at a time from words_id.json, the spoken word highlighted. Voice: public/voice/kendi_basah_id.wav.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { mountAnim } from "./anim";
import { POSES, isNight } from "./acting";
import { camAt, shotAt, DIPS } from "./shots";
import { WIDTH, HEIGHT, D_SCALE } from "./layout";
import WORDS from "./words_id.json";

export type ShortProps = { skeleton?: boolean; captions?: boolean; from?: number };

const Inner: React.FC<{ skeleton: boolean; from: number }> = ({ skeleton, from }) => {
  const F = useCurrentFrame() + from;
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const A = useMemo(() => mountAnim(W), [W]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  const s = camAt(F), fwd = new THREE.Vector3(...s.target).sub(new THREE.Vector3(...s.pos)).normalize();
  cam.position.set(...s.pos); cam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll)); cam.lookAt(...s.target);
  cam.fov = s.fov; cam.near = 0.03; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, { a: shotAt(F).hour });

  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  const poses = POSES.filter((c) => c.on(F)).map((c) => ({ ...c, p: c.pose(F) }));
  const pt = (id: string, k: "handR" | "handL" | "hips") => { const q = poses.find((c) => c.id === id); if (!q) return undefined; const p = q.p[k] as number[]; return new THREE.Vector3(p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE); };
  const heroHips = pt("hero", "hips");
  A.update(F, cam, { hero: pt("hero", "handR"), heroL: pt("hero", "handL"), heroHead: heroHips ? heroHips.clone().add(new THREE.Vector3(0, 1.85 * D_SCALE, 0)) : undefined, trader1: pt("trader1", "handR"), merchant: pt("merchant", "handR") });
  const night = isNight(F), lamps = night ? [{ pos: [A.lampAt.x / D_SCALE, (A.lampAt.y + 0.2) / D_SCALE, A.lampAt.z / D_SCALE] as [number, number, number], color: "#ffab4a", strength: 1.1, reach: 4 }] : [];
  useLayoutEffect(() => {
    const gs = poses.map((c) => { const g = buildCharacter(c.p, c.style, env); if (skeleton) addSkeletonOverlay(g); return g; });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e, lamps);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

/** caption chunks: 1-3 words, broken after punctuation; each chunk shows from its first word to its last word (+6 f) */
type Wd = { w: string; a: number; b: number };
const CHUNKS: Wd[][] = (() => { const out: Wd[][] = []; let cur: Wd[] = [];
  for (const w of WORDS as Wd[]) { cur.push(w); if (cur.length === 3 || /[.,!?:;]$/.test(w.w) || (cur.length === 2 && w.w.length > 9)) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur); return out; })();
const Captions: React.FC<{ from: number }> = ({ from }) => {
  const F = useCurrentFrame() + from, t = F / 30;
  const i = CHUNKS.findIndex((c, k) => t >= c[0].a - 0.05 && t < (CHUNKS[k + 1]?.[0].a ?? c[c.length - 1].b + 0.4) - 0.05);
  if (i < 0) return null;
  const c = CHUNKS[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 30, rowGap: 4, textAlign: "center", fontFamily: "Arial Black, 'DejaVu Sans', Arial, sans-serif", fontSize: 84, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {c.map((w, k) => { const on = t >= w.a - 0.03 && t < (c[k + 1]?.a ?? w.b + 0.05) - 0.03, shown = t >= w.a - 0.03;
          return <span key={k} style={{ color: on ? "#ffd23a" : "#ffffff", WebkitTextStroke: "11px #1a1010", paintOrder: "stroke",
            display: shown ? "inline-block" : "none", textShadow: "6px 7px 0 rgba(20,10,10,0.85)" }}>{w.w.replace(/["“”]/g, "")}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

/** a 6-frame dip through deep blue where the story jumps in time (night / next morning) */
const Dip: React.FC<{ from: number }> = ({ from }) => { const F = useCurrentFrame() + from; let o = 0;
  for (const d of DIPS) o = Math.max(o, 1 - Math.min(1, Math.abs(F - d + 0.5) / 4));
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: "#0b1230", opacity: o * 0.92, pointerEvents: "none" }} /> : null; };

export const KendiBasah: React.FC<ShortProps> = ({ skeleton, captions = true, from = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: "#dfe7e4" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 87.7, near: 0.03, far: 2500 }}>
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} from={from} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.2) 100%)", pointerEvents: "none" }} />
    <Dip from={from} />
    {captions && <Captions from={from} />}
    <Sequence from={-from}><Audio src={staticFile("voice/kendi_basah_id.wav")} /></Sequence>
  </AbsoluteFill>
);
