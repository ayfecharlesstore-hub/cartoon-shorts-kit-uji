// Kendi Basah · compositions. KendiSet: the set still (stop 3), one frame per view (layout.ts SET_VIEWS).
import React from "react";
import { Composition } from "remotion";
import { KendiBasah } from "./KendiBasah";
import { FPS, WIDTH, HEIGHT, SET_VIEWS } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="KendiSet" component={KendiBasah} durationInFrames={SET_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false }} />
    <Composition id="KendiSetNight" component={KendiBasah} durationInFrames={SET_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "night" as const, skeleton: false }} />
  </>
);
