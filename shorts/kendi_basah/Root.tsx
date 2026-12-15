// Kendi Basah · compositions. KendiSet: the set still (stop 3), one frame per view (layout.ts SET_VIEWS).
import React from "react";
import { Composition } from "remotion";
import { KendiSetStill } from "./KendiSet";
import { FPS, WIDTH, HEIGHT, SET_VIEWS } from "./layout";
import { KendiBasah } from "./KendiBasah";
import { BLOCK1_END, BLOCK2, BLOCKS, END } from "./shots";

export const Root: React.FC = () => (
  <>
    <Composition id="KendiSet" component={KendiSetStill} durationInFrames={SET_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false }} />
    <Composition id="KendiSetNight" component={KendiSetStill} durationInFrames={SET_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "night" as const, skeleton: false }} />
    {/* block 1 = panels 1-4 (f0-580), with captions and voice; and the same without captions for checkers/flaw_scan.py */}
    <Composition id="KendiBlock1" component={KendiBasah} durationInFrames={BLOCK1_END + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, from: 0 }} />
    <Composition id="KendiBlock1Clean" component={KendiBasah} durationInFrames={BLOCK1_END + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, from: 0 }} />
    <Composition id="KendiBlock2" component={KendiBasah} durationInFrames={BLOCK2[1] - BLOCK2[0] + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, from: BLOCK2[0] }} />
    {BLOCKS.slice(2).map(([a, b], i) => (
      <Composition key={i} id={`KendiBlock${i + 3}`} component={KendiBasah} durationInFrames={b - a + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, from: a }} />
    ))}
    {/* the whole short, and the same without captions (keep it: re-caption another language without re-rendering) */}
    <Composition id="KendiFull" component={KendiBasah} durationInFrames={END + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, from: 0 }} />
    <Composition id="KendiFullClean" component={KendiBasah} durationInFrames={END + 1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, from: 0 }} />
  </>
);
