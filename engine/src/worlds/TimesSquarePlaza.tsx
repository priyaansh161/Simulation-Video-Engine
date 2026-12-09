// ENGINE v5.4 TIMES SQUARE–STYLE DOWNTOWN PLAZA (`worlds/TimesSquarePlaza.tsx`):
// Iconic sunlit (or twilight/alert) downtown billboard plaza built seamlessly into `CinematicCity` (at z = -84)
// OR drop-in standalone at [0, 0, 0] for live-broadcast, crowd, alert & downtown spectacle videos!
// Features:
//   - Narrow One-Times-Square–style wedge centerpiece tower with 4 stacked animated LED mega-screens & countdown orb
//   - Iconic glowing poppy-red stepped bleachers (TKTS-style viewing steps) & wide pedestrian bowtie plaza
//   - 12+ vibrant animated skyscraper billboards, vertical neon blade signs & a wrapping scrolling LED news ticker ribbon
//   - ONE unified `liveMode` ("normal" | "breaking" | "aerial" | "alert" | "nosignal") that can flip the ENTIRE
//     plaza simultaneously from vibrant sunlit ads -> breaking news -> live chopper feed -> full-plaza red EMERGENCY ALERT!
//   - Glossy red double-decker tour bus, yellow taxis, subway entrance canopy, cafe umbrellas, bollards & optional crowd.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { surfaceMat, type SurfaceKind } from "../three/Flat";
import { PlazaBillboard, TrafficSignalPost } from "../three/DiegeticScreen";
import { CROWD_LOOKS, NpcActor } from "../three/NpcDirector";
import type { V3 } from "../physics/sim";

export type PlazaLiveMode = "normal" | "breaking" | "aerial" | "alert" | "nosignal";

const B: React.FC<{
  p: V3;
  s: V3;
  c: string;
  k?: SurfaceKind;
  r?: V3;
  shadow?: boolean;
  m?: THREE.Material | THREE.Material[];
}> = ({ p, s, c, k = "matte", r, shadow = true, m }) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? surfaceMat(c, k)}>
    <boxGeometry args={s} />
  </mesh>
);

const C: React.FC<{
  p: V3;
  r: number;
  r2?: number;
  h: number;
  c: string;
  k?: SurfaceKind;
  seg?: number;
  rot?: V3;
  shadow?: boolean;
}> = ({ p, r, r2, h, c, k = "matte", seg = 8, rot, shadow = true }) => (
  <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={surfaceMat(c, k)}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
  </mesh>
);

// Dynamic CanvasTexture hook (synchronous draw per frame -> 100% deterministic in Remotion!)
function useLiveTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return { canvas: c, tex: t };
  }, [w, h]);
  const g = canvas.getContext("2d")!;
  draw(g, w, h);
  tex.needsUpdate = true;
  useEffect(() => () => tex.dispose(), [tex]);
  void deps;
  return tex;
}

type AdSpec = {
  title: string;
  sub: string;
  bgA: string;
  bgB: string;
  accent: string;
  fg?: string;
  shape?: "orb" | "stripes" | "wave" | "burst";
};

/** Vibrant animated commercial LED billboard that cleanly flips to ALERT or NO SIGNAL when `liveMode` triggers! */
const AnimatedAdScreen: React.FC<{
  position: V3;
  rotation?: V3;
  width: number;
  height: number;
  ad: AdSpec;
  liveMode: PlazaLiveMode;
  headline?: string;
  t: number;
}> = ({ position, rotation = [0, 0, 0], width, height, ad, liveMode, headline = "EMERGENCY ALERT", t }) => {
  const tex = useLiveTex(
    512,
    Math.max(192, Math.round(512 * (height / width))),
    (g, w, h) => {
      if (liveMode === "nosignal") {
        g.fillStyle = "#0b0f16";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#8a96a6";
        g.font = `800 ${Math.round(h * 0.16)}px 'Segoe UI', sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("NO SIGNAL", w / 2, h / 2);
        return;
      }
      if (liveMode === "alert") {
        const pulse = Math.floor(t * 4) % 2 === 0;
        g.fillStyle = pulse ? "#dc2222" : "#b81818";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 8;
        g.strokeRect(14, 14, w - 28, h - 28);
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `900 ${Math.round(Math.min(w * 0.10, h * 0.20))}px 'Segoe UI', sans-serif`;
        g.fillText(headline, w / 2, h * 0.42);
        g.font = `700 ${Math.round(Math.min(w * 0.065, h * 0.12))}px 'Segoe UI', sans-serif`;
        g.fillStyle = "#ffe999";
        g.fillText("SEEK SHELTER IMMEDIATELY", w / 2, h * 0.66);
        return;
      }

      // Vibrant poppy animated gradient ad graphic!
      const grd = g.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, ad.bgA);
      grd.addColorStop(1, ad.bgB);
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);

      // Animated motion accent shape
      g.save();
      if (ad.shape === "stripes") {
        g.fillStyle = ad.accent;
        g.globalAlpha = 0.25;
        const shift = (t * 45) % 80;
        for (let x = -80; x < w + 80; x += 80) {
          g.beginPath();
          g.moveTo(x + shift, 0);
          g.lineTo(x + 36 + shift, 0);
          g.lineTo(x - 24 + shift, h);
          g.lineTo(x - 60 + shift, h);
          g.fill();
        }
      } else if (ad.shape === "wave") {
        g.strokeStyle = ad.accent;
        g.lineWidth = 10;
        g.globalAlpha = 0.45;
        for (let row = 0; row < 3; row++) {
          g.beginPath();
          for (let x = 0; x <= w; x += 16) {
            const y = h * (0.3 + row * 0.22) + Math.sin(x * 0.02 + t * 3 + row) * 22;
            if (x === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.stroke();
        }
      } else {
        g.fillStyle = ad.accent;
        g.globalAlpha = 0.30;
        const r = Math.min(w, h) * (0.32 + Math.sin(t * 2.4) * 0.04);
        g.beginPath();
        g.arc(w * 0.78, h * 0.35, r, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.16;
        g.beginPath();
        g.arc(w * 0.2, h * 0.78, r * 0.75, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // Crisp bold typography (auto-fitted so text never touches screen margins!)
      const fitFont = (txt: string, weight: string, startPx: number, maxW: number) => {
        let px = startPx;
        g.font = `${weight} ${px}px 'Segoe UI Black', 'Segoe UI', sans-serif`;
        while (g.measureText(txt).width > maxW && px > 14) {
          px -= 2;
          g.font = `${weight} ${px}px 'Segoe UI Black', 'Segoe UI', sans-serif`;
        }
      };
      g.fillStyle = ad.fg ?? "#ffffff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      fitFont(ad.title, "900", Math.round(Math.min(w * 0.135, h * 0.25)), w * 0.86);
      g.fillText(ad.title, w / 2, h * 0.44);

      g.fillStyle = ad.accent;
      fitFont(ad.sub, "800", Math.round(Math.min(w * 0.062, h * 0.12)), w * 0.86);
      g.fillText(ad.sub, w / 2, h * 0.70);

      // Subtle glossy top bar
      g.fillStyle = "rgba(255,255,255,0.14)";
      g.fillRect(0, 0, w, Math.max(8, h * 0.06));
    },
    [ad, liveMode, headline, t]
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={surfaceMat("#171d26", "metal")}>
        <boxGeometry args={[width + 0.45, height + 0.45, 0.36]} />
      </mesh>
      <mesh position={[0, 0, 0.20]} userData={{ noAO: true }}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={true} />
      </mesh>
    </group>
  );
};

/** Continuous scrolling horizontal LED news/stock ticker ribbon wrapping around plaza towers! */
const ScrollingTickerRibbon: React.FC<{
  position: V3;
  rotation?: V3;
  width: number;
  height?: number;
  text: string;
  bg?: string;
  fg?: string;
  t: number;
}> = ({ position, rotation = [0, 0, 0], width, height = 1.45, text, bg = "#0d1626", fg = "#ffe14d", t }) => {
  const tex = useLiveTex(
    1024,
    128,
    (g, w, h) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.fillRect(0, 0, w, 6);
      g.fillRect(0, h - 6, w, 6);
      g.font = "900 58px Consolas, 'Segoe UI', monospace";
      g.textBaseline = "middle";
      const full = `${text}   ★   ${text}   ★   `;
      const tw = g.measureText(full).width;
      const offset = -((t * 165) % Math.max(200, tw / 2));
      g.fillText(full, offset, h / 2 + 2);
      g.fillText(full, offset + tw, h / 2 + 2);
    },
    [text, bg, fg, t]
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={surfaceMat("#161b24", "metal")}>
        <boxGeometry args={[width + 0.2, height + 0.2, 0.24]} />
      </mesh>
      <mesh position={[0, 0, 0.13]} userData={{ noAO: true }}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={true} />
      </mesh>
    </group>
  );
};

/** Iconic vibrant red TKTS-style illuminated stepped plaza bleachers with clear glass guardrails! */
const RedPlazaSteps: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => {
  const steps = 11;
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: steps }, (_, i) => {
        const y = (i + 0.5) * 0.34;
        const d = (steps - i) * 0.55;
        const z = -i * 0.275;
        return (
          <group key={i}>
            <B p={[0, y, z]} s={[9.4, 0.32, d]} c="#e02926" k="paint" />
            {/* Subtle glowing red step riser strip */}
            <mesh position={[0, y + 0.04, z + d / 2 + 0.01]} userData={{ noAO: true }}>
              <planeGeometry args={[9.2, 0.14]} />
              <meshBasicMaterial color="#ff5e4d" toneMapped={true} />
            </mesh>
          </group>
        );
      })}
      {/* Left/right side glass balustrades */}
      {[-4.75, 4.75].map((x) => (
        <B key={x} p={[x, 2.35, -1.6]} s={[0.10, 1.35, 6.4]} c="#9fd8ff" k="glass" r={[-0.55, 0, 0]} />
      ))}
    </group>
  );
};

/** Vibrant glossy red open-top double-decker downtown tour bus! */
const DoubleDeckerBus: React.FC<{ position: V3; yaw?: number }> = ({ position, yaw = 0 }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <B p={[0, 1.15, 0]} s={[10.6, 1.55, 2.52]} c="#e02b24" k="paint" />
    <B p={[0, 2.02, 0]} s={[10.4, 0.95, 2.46]} c="#20466b" k="glass" />
    <B p={[0, 2.85, 0]} s={[10.6, 0.90, 2.52]} c="#e02b24" k="paint" />
    <B p={[0, 3.45, 0]} s={[10.2, 0.42, 2.48]} c="#f8d23a" k="paint" />
    {/* Upper open-deck safety rail & seats */}
    <B p={[0, 3.92, 1.22]} s={[10.0, 0.55, 0.08]} c="#a4d4f5" k="glass" />
    <B p={[0, 3.92, -1.22]} s={[10.0, 0.55, 0.08]} c="#a4d4f5" k="glass" />
    {[-3.4, 3.4].flatMap((x) =>
      [-1.22, 1.22].map((z) => (
        <C key={`${x}${z}`} p={[x, 0.48, z]} r={0.48} h={0.32} c="#1a1f26" k="matte" seg={10} rot={[Math.PI / 2, 0, 0]} />
      ))
    )}
    {[-0.85, 0.85].map((z) => (
      <mesh key={z} position={[5.32, 0.85, z]} userData={{ noAO: true }}>
        <boxGeometry args={[0.06, 0.24, 0.34]} />
        <meshBasicMaterial color="#fff7d6" toneMapped={false} />
      </mesh>
    ))}
  </group>
);

const ADS: AdSpec[] = [
  { title: "NOVA AIR", sub: "MUMBAI  ·  TOKYO  ·  NEW YORK", bgA: "#0e5ed8", bgB: "#36b8ff", accent: "#ffe352", shape: "stripes" },
  { title: "BOLT 5G", sub: "ZERO LATENCY WORLDWIDE", bgA: "#6e22d4", bgB: "#c838a8", accent: "#7fe9ff", shape: "wave" },
  { title: "SOLAR CITRUS", sub: "ICE COLD REFRESHMENT", bgA: "#ff6e14", bgB: "#f5b818", accent: "#fff8d6", shape: "orb" },
  { title: "CINEMA MAX", sub: "NOW PLAYING IN IMAX 3D", bgA: "#d92238", bgB: "#6e1028", accent: "#ffd447", shape: "stripes" },
  { title: "GREEN PULSE", sub: "CLEAN ENERGY TOMORROW", bgA: "#168f48", bgB: "#3fd170", accent: "#fff8d6", shape: "wave" },
  { title: "SKYLINE LIVE", sub: "TONIGHT AT 8:00 PM", bgA: "#142e66", bgB: "#1e88e5", accent: "#ff72b6", shape: "orb" },
  { title: "AWKWARD TECH", sub: "PUSHING REALITY FURTHER", bgA: "#0b468c", bgB: "#1683c3", accent: "#7fe9ff", shape: "wave" },
  { title: "SPICE EXPRESS", sub: "CHAI  ·  STREET EATS", bgA: "#e03a26", bgB: "#ff9924", accent: "#fff4cc", shape: "stripes" },
];

export type TimesSquarePlazaProps = {
  position?: V3;
  rotation?: V3;
  /** Live broadcast state for ALL hero & ad screens simultaneously! */
  liveMode?: PlazaLiveMode;
  headline?: string;
  subline?: string;
  tickerText?: string;
  specks?: number;
  /** Include lively pedestrians + double-decker bus + yellow cabs inside the plaza */
  life?: boolean;
  /** Optional world point nearby pedestrians look toward */
  lookAt?: V3;
  t?: number;
};

/**
 * Flagship Times Square–Style Downtown Plaza (`64 m` wide × `62 m` deep, faces `+Z` toward the main avenue!).
 * Mount standalone at `[0, 0, 0]` OR automatically inside `CinematicCity` via `downtownPlaza={true}` at `[0, 0, -84]`.
 */
export const TimesSquarePlaza: React.FC<TimesSquarePlazaProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  liveMode = "normal",
  headline = "LIVE DOWNTOWN PLAZA",
  subline = "BREAKING COVERAGE · STAY CLEAR",
  tickerText = "LIVE: DOWNTOWN PLAZA TRAFFIC STEADY  ·  SUNNY 28°C  ·  METRO LINE EXPRESS ON TIME",
  specks = 0,
  life = true,
  lookAt,
  t = 0,
}) => {
  const isAlert = liveMode === "alert";
  const heroMode =
    liveMode === "alert"
      ? "alert"
      : liveMode === "nosignal"
        ? "nosignal"
        : liveMode === "aerial"
          ? "aerial"
          : "news";

  const plazaPeople = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: (random(`tsx${i}`) - 0.5) * 20,
        z: 6 + random(`tsz${i}`) * 18,
        yaw: random(`tsy${i}`) * Math.PI * 2,
        look: CROWD_LOOKS[i % CROWD_LOOKS.length],
        walk: i % 3 === 0,
        ph: i * 1.4,
      })),
    []
  );

  const glowColor = isAlert ? "#ff2a2a" : liveMode === "nosignal" ? "#304058" : "#6ed4ff";
  const glowInt = isAlert ? 28 : liveMode === "nosignal" ? 0 : 12;

  return (
    <group position={position} rotation={rotation}>
      {/* Wide Downtown Bowtie Asphalt & Bright Sunlit Pedestrian Plaza Islands */}
      <B p={[0, -0.03, 0]} s={[56, 0.08, 60]} c="#49515d" k="asphalt" shadow={false} />
      {/* Central bowtie pedestrian island (between southbound & northbound lanes) */}
      <B p={[0, 0.05, 8]} s={[15.5, 0.16, 26]} c="#dad4c8" k="matte" shadow={false} />
      {/* Wide flanking sidewalks */}
      <B p={[-22, 0.05, 2]} s={[12, 0.16, 56]} c="#d6d0c4" k="matte" shadow={false} />
      <B p={[22,  0.05, 2]} s={[12, 0.16, 56]} c="#d6d0c4" k="matte" shadow={false} />

      {/* Crisp zebra crosswalks entering the plaza */}
      {[-6.5, -5.0, -3.5, -2.0, -0.5, 1.0, 2.5, 4.0, 5.5, 7.0].map((x, i) => (
        <B key={i} p={[x, 0.015, 23.5]} s={[0.78, 0.012, 3.6]} c="#f2f6fa" k="paint" shadow={false} />
      ))}

      {/* Iconic Red TKTS-Style Viewing Steps facing +Z down the plaza */}
      <RedPlazaSteps position={[0, 0.13, 1.8]} />

      {/* Safety Bollards & Bright Umbrella Cafe Tables on the pedestrian island */}
      {[-6.5, -4.5, -2.5, 2.5, 4.5, 6.5].map((x) => (
        <group key={`pb${x}`} position={[x, 0.13, 20.6]}>
          <C p={[0, 0.44, 0]} r={0.11} h={0.88} c="#1f2630" k="metal" seg={8} />
          <C p={[0, 0.72, 0]} r={0.116} h={0.14} c="#f6cb2e" k="paint" seg={8} />
        </group>
      ))}
      {[[-4.4, 14.5, "#e6392e"], [4.6, 13.8, "#1f8ae6"], [-3.8, 9.8, "#f5a623"], [4.2, 9.5, "#26b358"]].map(([x, z, col], i) => (
        <group key={`um${i}`} position={[x as number, 0.13, z as number]}>
          <C p={[0, 0.42, 0]} r={0.05} h={0.84} c="#35404d" k="metal" seg={6} />
          <C p={[0, 0.85, 0]} r={0.62} h={0.06} c="#f4f6fa" k="paint" seg={10} />
          <C p={[0, 1.45, 0]} r={0.04} h={1.85} c="#35404d" k="metal" seg={6} />
          <mesh position={[0, 2.48, 0]} castShadow material={surfaceMat(col as string, "paint")}>
            <coneGeometry args={[1.45, 0.52, 8]} />
          </mesh>
        </group>
      ))}

      {/* Classic Subway Entrance Canopy on the right sidewalk */}
      <group position={[18.8, 0.13, 16.5]}>
        <B p={[0, 0.62, 0]} s={[2.8, 1.24, 5.2]} c="#1f6e43" k="metal" />
        <B p={[0, 0.64, 0.2]} s={[2.3, 1.15, 4.6]} c="#141a22" k="matte" />
        {[-1.3, 1.3].map((x) => (
          <group key={x} position={[x, 2.45, 2.5]}>
            <C p={[0, -0.6, 0]} r={0.07} h={2.2} c="#1f6e43" k="metal" seg={8} />
            <mesh userData={{ noAO: true }}>
              <sphereGeometry args={[0.24, 10, 8]} />
              <meshBasicMaterial color="#38f278" toneMapped={false} />
            </mesh>
          </group>
        ))}
        <B p={[0, 2.85, 2.5]} s={[2.9, 0.46, 0.22]} c="#141a22" k="metal" />
      </group>

      {/* ===================================================================== */}
      {/* CENTERPIECE: ONE PLAZA TOWER (Narrow Wedge Tower Stacked With Screens) */}
      {/* ===================================================================== */}
      <group position={[0, 0, -14.5]}>
        {/* Narrow iconic wedge tower shaft */}
        <B p={[0, 24, 0]} s={[12.8, 48, 11.2]} c="#2d3848" k="glass" />
        <B p={[0, 2.2, 0]} s={[13.2, 4.4, 11.6]} c="#222a36" k="metal" />
        <B p={[0, 48.4, 0]} s={[13.4, 0.8, 11.8]} c="#dfe6ee" k="metal" />
        {/* Rooftop mast + glowing New Year's countdown orb */}
        <C p={[0, 54.5, 0]} r={0.18} r2={0.08} h={12.5} c="#dce4ee" k="metal" seg={8} />
        <mesh position={[0, 56.5, 0]} userData={{ noAO: true }}>
          <icosahedronGeometry args={[1.35, 1]} />
          <meshBasicMaterial color={isAlert ? "#ff4040" : "#88f0ff"} toneMapped={false} />
        </mesh>

        {/* Wrapping Scrolling Ticker Ribbon at podium level (+Z, +X, -X faces!) */}
        <ScrollingTickerRibbon
          position={[0, 5.2, 5.9]}
          width={12.8}
          height={1.45}
          text={isAlert ? "EMERGENCY ALERT  ·  GET INSIDE AND STAY INSIDE  ·  FOLLOW LOCAL AUTHORITIES" : tickerText}
          bg={isAlert ? "#990f0f" : "#0b1526"}
          fg={isAlert ? "#ffffff" : "#ffe14d"}
          t={t}
        />

        {/* Stack of 4 Giant LED Mega-Screens climbing the entire front (+Z) facade! */}
        <PlazaBillboard
          position={[0, 10.6, 5.85]}
          width={11.8}
          height={6.6}
          mode={heroMode}
          headline={headline}
          subline={subline}
          specks={specks}
          t={t}
        />
        <AnimatedAdScreen position={[0, 19.2, 5.85]} width={11.6} height={8.0} ad={ADS[0]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[0, 29.0, 5.85]} width={11.4} height={8.8} ad={ADS[1]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[0, 39.6, 5.85]} width={11.0} height={9.6} ad={ADS[6]} liveMode={liveMode} headline={headline} t={t} />

        {/* Flanking side screens on +X and -X of the centerpiece tower */}
        <AnimatedAdScreen position={[6.6, 16.0, 0]} rotation={[0, Math.PI / 2, 0]} width={9.6} height={11.0} ad={ADS[2]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[-6.6, 16.0, 0]} rotation={[0, -Math.PI / 2, 0]} width={9.6} height={11.0} ad={ADS[3]} liveMode={liveMode} headline={headline} t={t} />
      </group>

      {/* ===================================================================== */}
      {/* LEFT & RIGHT SKYSCRAPER CANYON WALLS WRAPPED IN BILLBOARDS            */}
      {/* ===================================================================== */}
      {/* West (Left) Mega-Screen Skyscrapers */}
      <group position={[-25, 0, -4]}>
        <B p={[0, 29, 0]} s={[16, 58, 22]} c="#c4d3e3" k="glass" />
        <B p={[0, 58.4, 0]} s={[16.6, 0.8, 22.6]} c="#e4ecf5" k="matte" />
        <PlazaBillboard
          position={[8.25, 11.2, 2.5]}
          rotation={[0, Math.PI / 2, 0]}
          width={13.5}
          height={7.4}
          mode={heroMode}
          headline={headline}
          subline={subline}
          specks={specks}
          t={t}
        />
        <AnimatedAdScreen position={[8.25, 22.8, 2.5]} rotation={[0, Math.PI / 2, 0]} width={13.0} height={12.0} ad={ADS[3]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[8.25, 36.2, 2.5]} rotation={[0, Math.PI / 2, 0]} width={12.5} height={10.5} ad={ADS[4]} liveMode={liveMode} headline={headline} t={t} />
        <ScrollingTickerRibbon
          position={[8.22, 5.4, 2.5]}
          rotation={[0, Math.PI / 2, 0]}
          width={18.0}
          height={1.35}
          text={isAlert ? "EMERGENCY ALERT · CLEAR THE STREETS IMMEDIATELY" : tickerText}
          bg={isAlert ? "#a31212" : "#10203a"}
          fg={isAlert ? "#ffffff" : "#7fe9ff"}
          t={t + 1.5}
        />
      </group>

      <group position={[-25, 0, 18]}>
        <B p={[0, 24, 0]} s={[16, 48, 18]} c="#e6d6be" k="matte" />
        <B p={[0, 48.4, 0]} s={[16.6, 0.8, 18.6]} c="#eef2f6" k="matte" />
        <AnimatedAdScreen position={[8.25, 12.2, 0]} rotation={[0, Math.PI / 2, 0]} width={12.5} height={8.8} ad={ADS[7]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[8.25, 24.0, 0]} rotation={[0, Math.PI / 2, 0]} width={11.5} height={10.5} ad={ADS[5]} liveMode={liveMode} headline={headline} t={t} />
      </group>

      {/* East (Right) Mega-Screen Skyscrapers */}
      <group position={[25, 0, -4]}>
        <B p={[0, 31, 0]} s={[16, 62, 22]} c="#d5e2f0" k="glass" />
        <B p={[0, 62.4, 0]} s={[16.6, 0.8, 22.6]} c="#e8eff7" k="matte" />
        <PlazaBillboard
          position={[-8.25, 11.2, 2.5]}
          rotation={[0, -Math.PI / 2, 0]}
          width={13.5}
          height={7.4}
          mode={heroMode}
          headline={headline}
          subline={subline}
          specks={specks}
          t={t}
        />
        <AnimatedAdScreen position={[-8.25, 22.8, 2.5]} rotation={[0, -Math.PI / 2, 0]} width={13.0} height={12.0} ad={ADS[2]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[-8.25, 36.2, 2.5]} rotation={[0, -Math.PI / 2, 0]} width={12.5} height={10.5} ad={ADS[0]} liveMode={liveMode} headline={headline} t={t} />
        <ScrollingTickerRibbon
          position={[-8.22, 5.4, 2.5]}
          rotation={[0, -Math.PI / 2, 0]}
          width={18.0}
          height={1.35}
          text={isAlert ? "EMERGENCY ALERT · CLEAR THE STREETS IMMEDIATELY" : tickerText}
          bg={isAlert ? "#a31212" : "#1c1230"}
          fg={isAlert ? "#ffffff" : "#f7c6ec"}
          t={t + 3.0}
        />
      </group>

      <group position={[25, 0, 18]}>
        <B p={[0, 26, 0]} s={[16, 52, 18]} c="#cfdbe6" k="glass" />
        <B p={[0, 52.4, 0]} s={[16.6, 0.8, 18.6]} c="#eef2f6" k="matte" />
        <AnimatedAdScreen position={[-8.25, 12.2, 0]} rotation={[0, -Math.PI / 2, 0]} width={12.5} height={8.8} ad={ADS[4]} liveMode={liveMode} headline={headline} t={t} />
        <AnimatedAdScreen position={[-8.25, 24.0, 0]} rotation={[0, -Math.PI / 2, 0]} width={11.5} height={10.5} ad={ADS[1]} liveMode={liveMode} headline={headline} t={t} />
      </group>

      {/* Vertical Glowing Neon Blade Signs jutting from the canyon walls */}
      {[
        { p: [-16.2, 16, 8.5] as V3, c: "#ff4d94" },
        { p: [16.2, 18, 8.5] as V3,  c: "#42e3ff" },
        { p: [-16.2, 14, -12.5] as V3, c: "#ffd442" },
        { p: [16.2, 15, -12.5] as V3,  c: "#4dff88" },
      ].map((bl, i) => (
        <group key={`bl${i}`} position={bl.p}>
          <B p={[0, 0, 0]} s={[1.1, 9.5, 0.35]} c="#18202c" k="metal" />
          <mesh position={[0, 0, 0.2]} userData={{ noAO: true }}>
            <planeGeometry args={[0.82, 8.8]} />
            <meshBasicMaterial color={isAlert ? "#ff3030" : liveMode === "nosignal" ? "#262d38" : bl.c} toneMapped={true} />
          </mesh>
        </group>
      ))}

      {/* Real dynamic screen-bounce light onto the plaza pavement (glows bright red during ALERT!) */}
      {glowInt > 0 && (
        <>
          <pointLight position={[0, 12, 4]} color={glowColor} intensity={glowInt} distance={48} decay={1.6} />
          <pointLight position={[-10, 11, 2]} color={isAlert ? "#ff2a2a" : "#ff9ce0"} intensity={glowInt * 0.7} distance={34} decay={1.7} />
          <pointLight position={[10, 11, 2]} color={isAlert ? "#ff2a2a" : "#ffe070"} intensity={glowInt * 0.7} distance={34} decay={1.7} />
        </>
      )}

      {/* Traffic Signals mounted cleanly on outer road curbs (zero obstruction of central plaza sightline!) */}
      <TrafficSignalPost position={[14.5, 0.13, 24.5]} yaw={Math.PI} state={isAlert ? "red" : "green"} walk={!isAlert} />
      <TrafficSignalPost position={[-14.5, 0.13, 24.5]} yaw={0} state="red" walk={false} />

      {/* Plaza Life: Double-Decker Tour Bus, Yellow Cabs & Bustling Pedestrians */}
      {life && (
        <>
          <DoubleDeckerBus position={[-11.8, 0.0, 10.5 - ((t * 3.8) % 24)]} yaw={-Math.PI / 2} />
          {/* Yellow Taxis cruising past the right bowtie lane */}
          {[0, 1, 2].map((i) => {
            const z = ((22 - (t * 5.2 + i * 14)) % 42 + 42) % 42 - 14;
            return (
              <group key={`tx${i}`} position={[11.6, 0.0, z]} rotation={[0, Math.PI / 2, 0]}>
                <B p={[0, 0.54, 0]} s={[4.1, 0.62, 1.8]} c="#f8c824" k="paint" />
                <B p={[-0.15, 1.10, 0]} s={[2.2, 0.54, 1.6]} c="#224466" k="glass" />
                <B p={[-0.15, 1.40, 0]} s={[2.12, 0.08, 1.58]} c="#f8c824" k="paint" />
                {[-1.3, 1.3].flatMap((wx) =>
                  [-0.88, 0.88].map((wz) => (
                    <C key={`${wx}${wz}`} p={[wx, 0.34, wz]} r={0.34} h={0.24} c="#1a1e24" k="matte" seg={8} rot={[Math.PI / 2, 0, 0]} />
                  ))
                )}
              </group>
            );
          })}
          {/* Bustling Plaza Crowd */}
          {plazaPeople.map((p, i) => (
            <NpcActor
              key={`pp${i}`}
              position={[p.x, 0.13, p.z]}
              yaw={p.yaw}
              look={p.look}
              behavior={isAlert ? "sprint" : p.walk ? "walk" : "idle"}
              lookAt={lookAt}
              t={t}
              phase={p.ph}
            />
          ))}
        </>
      )}
    </group>
  );
};
