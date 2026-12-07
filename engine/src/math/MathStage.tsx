import React from "react";
import { AbsoluteFill } from "remotion";
import { M } from "./mathTheme";
import { MathSoundContext, MathSounds } from "./Sound";

/** Black stage. Children are SVG elements in a 1920x1080 coordinate space. */
export const MathStage: React.FC<{ grid?: boolean; sounds?: MathSounds; children: React.ReactNode }> = ({ grid, sounds = {}, children }) => (
  <MathSoundContext.Provider value={sounds}>
  <AbsoluteFill style={{ background: M.bg }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      {grid && (
        <g stroke="#ffffff" strokeOpacity={0.05} strokeWidth={1}>
          {Array.from({ length: 31 }, (_, i) => <line key={`v${i}`} x1={i * 64} y1={0} x2={i * 64} y2={1080} />)}
          {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 64} x2={1920} y2={i * 64} />)}
        </g>
      )}
      {children}
    </svg>
  </AbsoluteFill>
  </MathSoundContext.Provider>
);
