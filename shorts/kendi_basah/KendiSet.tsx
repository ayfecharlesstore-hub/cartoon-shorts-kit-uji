// Kendi Basah · the composition. Set-still version (stop 3): frame F = view F of layout.ts SET_VIEWS.
// Order inside every frame: camera → light and awnings with that camera → the characters.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { POSES } from "./acting_set";
import { viewCam, WIDTH, HEIGHT } from "./layout";
import type { Hour } from "./lights";

export type KendiProps = { hour?: Hour; skeleton?: boolean };

const Inner: React.FC<{ hour: Hour; skeleton: boolean }> = ({ hour, skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  const s = viewCam(F), fwd = new THREE.Vector3(...s.target).sub(new THREE.Vector3(...s.pos)).normalize();
  cam.position.set(...s.pos); cam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll)); cam.lookAt(...s.target);
  cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, { a: hour });

  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = POSES.map((c) => { const g = buildCharacter(c.pose(F), c.style, env); if (skeleton) addSkeletonOverlay(g); return g; });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

export const KendiSetStill: React.FC<KendiProps> = ({ hour = "afternoon", skeleton }) => (
  <AbsoluteFill style={{ backgroundColor: "#e6e4dc" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 87.7, near: 0.05, far: 2500 }}>
      <Inner hour={hour} skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
