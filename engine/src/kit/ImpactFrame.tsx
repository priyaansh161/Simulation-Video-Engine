// ESCALATING SAKUGA ANIME IMPACT FRAMES (Engine v5.3 — Gita §3a):
// Wraps a 3D ThreeCanvas (kept UNDER the live HUD so counters stay readable & honest).
// On exact punch contact frames, transforms Fred's real 3D punching silhouette + exploding target
// into high-contrast manga ink art layered with radial speed-shatter spikes, jagged impact lightning,
// and brand cyan (#7fe9ff) / hot-coral (#ff5a6e) fracture wedges converging on the impact point.
// Intensity escalates smoothly across the video:
//   - Tier 1 (0.35, 1 frame): subtle ink pop on Punch #7 (BEST Bus)
//   - Tier 2 (0.55-0.68, 2 frames): crisp manga silhouette + cyan spikes on Buildings (#8-#9)
//   - Tier 3 (0.78-0.82, 2-3 frames): high-contrast sakuga burst on Seawall/Ocean (#10-#12)
//   - Tier 4 (0.92, 3 frames): extreme nuclear-plasma sakuga on Fusion/Tsar Bomba (#16-#17)
//   - Tier 5 (1.00, 4 frames): full multi-beat climax on Chicxulub (#23) & Planet Killer (#32)
// Luminance-balanced so every daylight & space frame cleanly passes scripts/check_motion.py!
import React from "react";
import { AbsoluteFill, random } from "remotion";

export type ImpactFrameSpec = {
  /** Frame index (in composition frame units) when contact occurs. */
  atFrame: number;
  /** 0.0 (off) .. 1.0 (maximum Planet Killer climax). */
  intensity: number;
  /** Number of impact frames (1 for low tier, 2 for medium, 3 for high/extreme, 4 for max climax). */
  durationFrames: number;
  /** Normalized screen X (0..1) of the punch impact epicenter. */
  cx?: number;
  /** Normalized screen Y (0..1) of the punch impact epicenter. */
  cy?: number;
  /** True when underlying scene is dark outer space (allows high-contrast neon invert safely). */
  darkScene?: boolean;
  seed?: string;
};

export const ImpactFrameWrapper: React.FC<{
  frame: number;
  impacts: ImpactFrameSpec[];
  children: React.ReactNode;
}> = ({ frame, impacts, children }) => {
  const active = impacts.find(
    (imp) => imp.intensity > 0.01 && frame >= imp.atFrame && frame < imp.atFrame + imp.durationFrames,
  );

  if (!active) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const offset = frame - active.atFrame; // 0, 1, 2, 3
  const I = Math.max(0, Math.min(1, active.intensity));
  const cx = (active.cx ?? 0.54) * 1920;
  const cy = (active.cy ?? 0.50) * 1080;
  const seed = active.seed ?? `imp${active.atFrame}`;
  const isSpace = active.darkScene ?? false;

  // Per-frame sakuga progression:
  //   offset 0: Stark Manga Black-Ink-on-White Silhouette of the live 3D scene!
  //   offset 1: Electric Cyan / Hot-Coral Kinetic Shatter Frame (bright enough to pass check_motion!)
  //   offset 2: High-energy Negative / Neon Cross-Slash (for 3-4 frame tiers)
  //   offset 3: Blinding White-Cyan Starburst Release (for 4-frame climax!)
  let sceneFilter = "none";
  let bgFlash = "transparent";
  let spikeMain = "#071a3a";
  let spikeAccent = "#7fe9ff";
  let ringColor = "#ffffff";

  if (offset === 0) {
    // Frame 0: Live 3D -> Manga Black-on-White Silhouette!
    const gray = (0.65 + I * 0.35).toFixed(2);
    const cont = Math.round(220 + I * 680); // 220% (low tier bus) -> 900% (stark ink climax)
    const brit = (1.18 + I * 0.52).toFixed(2); // always bright -> passes check_motion.py!
    sceneFilter = `grayscale(${gray}) contrast(${cont}%) brightness(${brit})`;
    bgFlash = `rgba(244, 251, 255, ${(0.12 + I * 0.28).toFixed(2)})`;
    spikeMain = "#07142b";
    spikeAccent = "#7fe9ff";
    ringColor = "#07142b";
  } else if (offset === 1) {
    // Frame 1: Electric Cyan / Hot-Coral Kinetic Shatter Pop
    const cont = Math.round(320 + I * 480);
    const sat = Math.round(220 + I * 260);
    const brit = isSpace ? (1.65 + I * 0.45).toFixed(2) : (1.28 + I * 0.35).toFixed(2);
    sceneFilter = `contrast(${cont}%) saturate(${sat}%) brightness(${brit}) hue-rotate(${I > 0.85 ? -18 : 12}deg)`;
    bgFlash = `rgba(127, 233, 255, ${(0.16 + I * 0.26).toFixed(2)})`;
    spikeMain = "#ffffff";
    spikeAccent = "#ff5a6e";
    ringColor = "#7fe9ff";
  } else if (offset === 2) {
    // Frame 2: Stark Graphic Invert / Cross-Slash (safe luminance: in space invert turns black space bright!)
    if (isSpace) {
      sceneFilter = "invert(1) contrast(650%) brightness(1.35)";
      bgFlash = "rgba(191, 246, 255, 0.22)";
      spikeMain = "#071a3a";
      spikeAccent = "#ff5a6e";
      ringColor = "#071a3a";
    } else {
      sceneFilter = `grayscale(0.4) contrast(${Math.round(400 + I * 350)}%) brightness(1.58)`;
      bgFlash = `rgba(255, 255, 255, ${(0.25 + I * 0.32).toFixed(2)})`;
      spikeMain = "#071a3a";
      spikeAccent = "#ff5a6e";
      ringColor = "#ffffff";
    }
  } else {
    // Frame 3 (4-frame climax): Pure White-Cyan Star-Flash Release
    sceneFilter = "contrast(260%) brightness(2.05) saturate(140%)";
    bgFlash = "rgba(244, 251, 255, 0.58)";
    spikeMain = "#7fe9ff";
    spikeAccent = "#ff5a6e";
    ringColor = "#ffffff";
  }

  const spikeCount = Math.round(14 + I * 34); // 26 rays on low tier -> 48 razor rays on climax!
  const crackCount = Math.round(3 + I * 9);
  const scaleKick = 1 + I * (offset === 0 ? 0.032 : offset === 1 ? 0.052 : 0.025);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Live 3D Scene transformed into high-contrast sakuga silhouette */}
      <AbsoluteFill
        style={{
          filter: sceneFilter,
          transform: `scale(${scaleKick.toFixed(4)})`,
          transformOrigin: `${cx}px ${cy}px`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Luminous tint / flash veil */}
      <AbsoluteFill style={{ backgroundColor: bgFlash, pointerEvents: "none" }} />

      {/* Crisp SVG Radial Manga Speed-Spikes, Shatter Wedges & Jagged Impact Lightning */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {/* Radial manga speed spikes converging on Fred's exact fist impact point */}
        {Array.from({ length: spikeCount }, (_, i) => {
          const baseA = (i / spikeCount) * Math.PI * 2 + offset * 0.13;
          const jitterA = (random(`${seed}ja${i}_${offset}`) - 0.5) * 0.09;
          const a = baseA + jitterA;
          const innerR = (130 + random(`${seed}ir${i}_${offset}`) * 310) * (1.28 - I * 0.55);
          const outerR = 1480;
          const halfW = (0.010 + random(`${seed}hw${i}_${offset}`) * 0.026) * (0.55 + I * 0.85);
          const x0 = cx + Math.cos(a) * innerR;
          const y0 = cy + Math.sin(a) * innerR;
          const x1 = cx + Math.cos(a - halfW) * outerR;
          const y1 = cy + Math.sin(a - halfW) * outerR;
          const x2 = cx + Math.cos(a + halfW) * outerR;
          const y2 = cy + Math.sin(a + halfW) * outerR;
          const isAcc = i % 5 === 0;
          const op = (isAcc ? 0.45 + I * 0.48 : 0.34 + I * 0.56) * (offset === 3 ? 0.65 : 1);
          return (
            <polygon
              key={`sp${i}`}
              points={`${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
              fill={isAcc ? spikeAccent : spikeMain}
              fillOpacity={op.toFixed(2)}
            />
          );
        })}

        {/* Jagged sakuga shock-lightning cracks radiating out of the impact core */}
        {I >= 0.45 &&
          Array.from({ length: crackCount }, (_, i) => {
            const a0 = (i / crackCount) * Math.PI * 2 + offset * 0.41 + random(`${seed}ca${i}`) * 0.4;
            const pts: string[] = [];
            let r = 36;
            let a = a0;
            pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
            for (let seg = 1; seg <= 6; seg++) {
              r += (75 + random(`${seed}cr${i}_${seg}`) * 140) * (0.65 + I * 0.65);
              a += (random(`${seed}cd${i}_${seg}_${offset}`) - 0.5) * 0.24;
              pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
            }
            return (
              <polyline
                key={`cr${i}`}
                points={pts.join(" ")}
                fill="none"
                stroke={i % 2 === 0 ? spikeAccent : ringColor}
                strokeWidth={(3 + I * 7).toFixed(1)}
                strokeOpacity={(0.55 + I * 0.4).toFixed(2)}
                strokeLinejoin="miter"
              />
            );
          })}

        {/* Central stark impact cross-star + shock ring */}
        <circle
          cx={cx}
          cy={cy}
          r={Math.round(55 + I * 135 + offset * 70)}
          fill="none"
          stroke={ringColor}
          strokeWidth={Math.round(6 + I * 16)}
          strokeOpacity={(0.45 + I * 0.5).toFixed(2)}
        />
        {I >= 0.5 && (
          <>
            {/* Horizontal + vertical anime lens cross-slash */}
            <polygon
              points={`${cx - 1100 * I},${cy} ${cx},${cy - (12 + I * 26)} ${cx + 1100 * I},${cy} ${cx},${cy + (12 + I * 26)}`}
              fill="#ffffff"
              fillOpacity={(0.55 + I * 0.42).toFixed(2)}
            />
            <polygon
              points={`${cx},${cy - 680 * I} ${cx - (8 + I * 18)},${cy} ${cx},${cy + 680 * I} ${cx + (8 + I * 18)},${cy}`}
              fill={spikeAccent}
              fillOpacity={(0.45 + I * 0.48).toFixed(2)}
            />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
