// ENGINE v5.4 DIEGETIC IN-WORLD SCREENS, METERS & SIGNALS:
// Moves rich live telemetry INSIDE the 3D world (belt pagers, analog needle meters, smartphones filling with
// interference specks, giant plaza LED billboards showing live aerial views / alerts, and working traffic signals)
// so viewers stay visually engaged without a cluttered 6-card game HUD!
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { surfaceMat } from "./Flat";
import type { V3 } from "../physics/sim";

function useDynamicCanvas(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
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

  // Draw synchronously during render so Remotion frame capture is 100% deterministic!
  const g = canvas.getContext("2d")!;
  draw(g, w, h);
  tex.needsUpdate = true;

  useEffect(() => () => tex.dispose(), [tex]);
  void deps;
  return tex;
}

/**
 * Clipped waist sensor / radiation pager (e.g., police officer's belt alarm).
 * Shows flashing ALARM header, live numeric readout, unit, and segmented rising bar graph.
 */
export const BeltPager: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  valueText: string;
  unit?: string;
  bars?: number;       // 0..10 lit segments
  alarm?: boolean;
  t?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, valueText, unit = "uSv/h", bars = 4, alarm = true, t = 0 }) => {
  const tex = useDynamicCanvas(
    256,
    192,
    (g, w, h) => {
      g.fillStyle = "#d9e4d2";
      g.fillRect(0, 0, w, h);
      const blink = alarm && Math.floor(t * 5) % 2 === 0;
      g.fillStyle = alarm ? (blink ? "#e62e2d" : "#b81d1d") : "#32423a";
      g.fillRect(0, 0, w, 42);
      g.fillStyle = "#ffffff";
      g.font = "900 22px 'Segoe UI', sans-serif";
      g.textAlign = "left";
      g.fillText(alarm ? "ALARM" : "READY", 16, 29);

      g.fillStyle = "#16201a";
      g.font = "800 58px Consolas, monospace";
      g.fillText(valueText, 16, 114);
      g.font = "700 22px 'Segoe UI', sans-serif";
      g.textAlign = "right";
      g.fillText(unit, w - 14, 110);

      // 10-segment bar graph
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i < bars ? "#16201a" : "rgba(22,32,26,0.18)";
        g.fillRect(16 + i * 22.5, 136, 17, 36);
      }
    },
    [valueText, unit, bars, alarm, t]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow material={surfaceMat("#1b212b", "paint")}>
        <boxGeometry args={[0.14, 0.21, 0.055]} />
      </mesh>
      <mesh position={[0, 0.115, 0]} castShadow material={surfaceMat("#f59e1d", "paint")}>
        <boxGeometry args={[0.155, 0.035, 0.065]} />
      </mesh>
      <mesh position={[0, -0.115, 0]} castShadow material={surfaceMat("#f59e1d", "paint")}>
        <boxGeometry args={[0.155, 0.035, 0.065]} />
      </mesh>
      {/* Live LCD screen */}
      <mesh position={[0, 0.015, 0.029]} userData={{ noAO: true }}>
        <planeGeometry args={[0.112, 0.088]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Tactile buttons */}
      {[-0.03, 0.03].map((x) => (
        <mesh key={x} position={[x, -0.072, 0.032]} material={surfaceMat("#9aa6b5", "metal")}>
          <boxGeometry args={[0.03, 0.024, 0.018]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Handheld analog survey meter (orange housing, white circular dial, sweeping red needle, range multiplier badge!).
 * Ideal for tight macro insert close-ups!
 */
export const AnalogSurveyMeter: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  reading: number;        // 0..10 (values > 10 peg past the red zone!)
  multiplier?: string;    // e.g. "x10", "x100", "x1K"
  unit?: string;          // e.g. "mR/hr", "kPa", "m/s"
  label?: string;
  dialAngle?: number;     // rotary switch angle
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  reading,
  multiplier = "x100",
  unit = "mR/hr",
  label = "SURVEY METER",
  dialAngle = 0,
}) => {
  const clamped = Math.max(0, Math.min(10.7, reading));
  const dialTex = useDynamicCanvas(
    512,
    512,
    (g, w, h) => {
      const cx = w / 2, cy = h / 2, r = w * 0.45;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#e6e9ee";
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 14;
      g.strokeStyle = "#181d24";
      g.stroke();

      // Scale arc (-142 deg to -38 deg)
      const a0 = (-142 * Math.PI) / 180;
      const a1 = (-38 * Math.PI) / 180;
      const aRed = a0 + (a1 - a0) * 0.72;
      g.lineWidth = 10;
      g.strokeStyle = "#1f2630";
      g.beginPath();
      g.arc(cx, cy + 50, r * 0.72, a0, aRed);
      g.stroke();
      g.strokeStyle = "#e02b20";
      g.beginPath();
      g.arc(cx, cy + 50, r * 0.72, aRed, a1);
      g.stroke();

      // Tick marks & numbers 0..10
      for (let i = 0; i <= 10; i++) {
        const a = a0 + (a1 - a0) * (i / 10);
        const rIn = r * 0.62, rOut = r * 0.74, rTxt = r * 0.50;
        g.strokeStyle = i >= 8 ? "#e02b20" : "#1f2630";
        g.lineWidth = i % 2 === 0 ? 5 : 3;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rIn, cy + 50 + Math.sin(a) * rIn);
        g.lineTo(cx + Math.cos(a) * rOut, cy + 50 + Math.sin(a) * rOut);
        g.stroke();
        if (i % 2 === 0) {
          g.fillStyle = i >= 8 ? "#e02b20" : "#181d24";
          g.font = "800 30px 'Segoe UI', sans-serif";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(String(i), cx + Math.cos(a) * rTxt, cy + 50 + Math.sin(a) * rTxt);
        }
      }

      // Labels
      g.fillStyle = "#1f2630";
      g.font = "800 30px 'Segoe UI', sans-serif";
      g.textAlign = "center";
      g.fillText(unit, cx, cy + 78);
      g.font = "700 18px 'Segoe UI', sans-serif";
      g.fillStyle = "#525e6d";
      g.fillText(label, cx, cy + 162);

      // Sweeping red needle
      const na = a0 + (a1 - a0) * (clamped / 10);
      g.strokeStyle = "#e62620";
      g.lineWidth = 8;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(cx - Math.cos(na) * 26, cy + 50 - Math.sin(na) * 26);
      g.lineTo(cx + Math.cos(na) * (r * 0.73), cy + 50 + Math.sin(na) * (r * 0.73));
      g.stroke();
      g.fillStyle = "#181d24";
      g.beginPath();
      g.arc(cx, cy + 50, 14, 0, Math.PI * 2);
      g.fill();
    },
    [clamped, unit, label]
  );

  const multTex = useDynamicCanvas(
    256,
    128,
    (g, w, h) => {
      g.fillStyle = "#10141a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffd95a";
      g.font = "900 72px 'Segoe UI', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(multiplier, w / 2, h / 2 + 4);
    },
    [multiplier]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Orange instrument box */}
      <mesh castShadow material={surfaceMat("#eb8917", "paint")}>
        <boxGeometry args={[0.38, 0.24, 0.14]} />
      </mesh>
      {/* Top black carry handle */}
      <mesh position={[0, 0.16, 0]} castShadow material={surfaceMat("#1c222b", "metal")}>
        <boxGeometry args={[0.26, 0.03, 0.04]} />
      </mesh>
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 0.135, 0]} castShadow material={surfaceMat("#1c222b", "metal")}>
          <boxGeometry args={[0.028, 0.05, 0.04]} />
        </mesh>
      ))}
      {/* Analog dial face */}
      <mesh position={[-0.055, 0, 0.072]} userData={{ noAO: true }}>
        <circleGeometry args={[0.105, 32]} />
        <meshBasicMaterial map={dialTex} toneMapped={false} />
      </mesh>
      {/* Multiplier LCD badge */}
      <mesh position={[0.115, 0.055, 0.072]} userData={{ noAO: true }}>
        <planeGeometry args={[0.11, 0.055]} />
        <meshBasicMaterial map={multTex} toneMapped={false} />
      </mesh>
      {/* Rotary selector knob */}
      <group position={[0.115, -0.045, 0.078]} rotation={[0, 0, dialAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={surfaceMat("#1c222b", "paint")}>
          <cylinderGeometry args={[0.036, 0.038, 0.025, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.015]} material={surfaceMat("#eef3f8", "metal")}>
          <boxGeometry args={[0.012, 0.056, 0.012]} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * In-world smartphone displaying live camera view with radiation/interference white specks,
 * red EMERGENCY ALERT banner, glitching static snow, or dead black screen!
 */
export const SmartphoneScreen: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  mode: "camera" | "alert" | "static" | "dead";
  specks?: number;      // 0..1 intensity of white sensor noise specks
  alertTitle?: string;
  alertBody?: string;
  clock?: string;
  t?: number;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mode,
  specks = 0.45,
  alertTitle = "EMERGENCY ALERT",
  alertBody = "GET INSIDE\nSTAY INSIDE",
  clock = "5:36",
  t = 0,
}) => {
  const frameSeed = Math.floor(t * 24);
  const tex = useDynamicCanvas(
    256,
    460,
    (g, w, h) => {
      if (mode === "dead") {
        g.fillStyle = "#080b10";
        g.fillRect(0, 0, w, h);
        return;
      }
      if (mode === "static") {
        g.fillStyle = "#181c22";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1600; i++) {
          const v = Math.floor(random(`st${frameSeed}_${i}`) * 255);
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(random(`sx${frameSeed}_${i}`) * w, random(`sy${frameSeed}_${i}`) * h, 4, 4);
        }
        return;
      }
      if (mode === "alert") {
        g.fillStyle = "#0f1726";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffffff";
        g.font = "800 58px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.fillText(clock, w / 2, 108);
        g.fillStyle = "#e02424";
        g.fillRect(16, 152, w - 32, 168);
        g.fillStyle = "#ffffff";
        g.font = "900 24px 'Segoe UI', sans-serif";
        g.fillText(alertTitle, w / 2, 198);
        g.font = "700 22px 'Segoe UI', sans-serif";
        alertBody.split("\n").forEach((line, li) => g.fillText(line, w / 2, 246 + li * 32));
      } else {
        // Stylized live camera view of blocky protagonist standing on sunny plaza + REC indicator
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#4caeff");
        bg.addColorStop(0.45, "#cfe8ff");
        bg.addColorStop(0.46, "#4d5561");
        bg.addColorStop(1, "#39404b");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        // Silhouetted buildings
        g.fillStyle = "#7a95b5";
        g.fillRect(0, 60, 62, 150);
        g.fillRect(190, 40, 66, 170);
        // Blocky Fred figure in frame
        g.fillStyle = "#1c3b6e"; g.fillRect(94, 114, 68, 22);
        g.fillStyle = "#f2c29b"; g.fillRect(100, 136, 56, 48);
        g.fillStyle = "#2898c8"; g.fillRect(84, 188, 88, 112);
        g.fillStyle = "#2e4875"; g.fillRect(90, 300, 76, 110);
        // Viewfinder focus brackets & REC badge
        g.strokeStyle = "rgba(255,255,255,0.8)";
        g.lineWidth = 3;
        g.strokeRect(52, 100, 152, 250);
        g.fillStyle = "#ff2b2b";
        g.beginPath(); g.arc(28, 30, 8, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff";
        g.font = "700 18px Consolas, monospace";
        g.textAlign = "left";
        g.fillText("REC 00:03", 44, 36);
      }

      // Dynamic white gamma/radiation sensor snow specks!
      const nSpecks = Math.floor(specks * 1400);
      for (let i = 0; i < nSpecks; i++) {
        const px = random(`px${frameSeed}_${i}`) * w;
        const py = random(`py${frameSeed}_${i}`) * h;
        const sz = 2 + random(`ps${frameSeed}_${i}`) * 5;
        g.fillStyle = random(`pc${frameSeed}_${i}`) > 0.2 ? "#ffffff" : "#9fe8ff";
        g.fillRect(px, py, sz, sz);
      }
    },
    [mode, specks, alertTitle, alertBody, clock, frameSeed]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow material={surfaceMat("#141922", "metal")}>
        <boxGeometry args={[0.092, 0.168, 0.012]} />
      </mesh>
      <mesh position={[0, 0, 0.007]} userData={{ noAO: true }}>
        <planeGeometry args={[0.084, 0.156]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/**
 * Giant architectural LED Plaza Billboard (mounts cleanly onto any building facade).
 * Modes: "news" (breaking news ticker), "aerial" (live overhead chopper plaza feed!), "alert" (red banner), "nosignal".
 */
export const PlazaBillboard: React.FC<{
  position: V3;
  rotation?: V3;
  width?: number;
  height?: number;
  mode: "news" | "aerial" | "alert" | "nosignal";
  headline?: string;
  subline?: string;
  specks?: number;
  t?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  width = 11.5,
  height = 6.2,
  mode,
  headline = "BREAKING: AVENUE CLOSED AT RUSH HOUR",
  subline = "STAY CLEAR OF THE PLAZA",
  specks = 0,
  t = 0,
}) => {
  const fSeed = Math.floor(t * 20);
  const tex = useDynamicCanvas(
    640,
    360,
    (g, w, h) => {
      if (mode === "nosignal") {
        g.fillStyle = "#0e1218";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#cfd8e3";
        g.font = "800 52px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("NO SIGNAL", w / 2, h / 2);
        return;
      }
      if (mode === "alert") {
        g.fillStyle = "#d92121";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 8;
        g.strokeRect(18, 18, w - 36, h - 36);
        g.fillStyle = "#ffffff";
        g.font = "900 54px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.fillText(headline, w / 2, h * 0.44);
        g.font = "700 32px 'Segoe UI', sans-serif";
        g.fillText(subline, w / 2, h * 0.65);
        return;
      }
      if (mode === "aerial") {
        // Crisp, unmistakable live news-helicopter overhead broadcast of the city intersection!
        g.fillStyle = "#2b323d";
        g.fillRect(0, 0, w, h);

        g.save();
        g.translate(w * 0.5, h * 0.48);
        g.rotate(-0.22); // dynamic angled helicopter camera framing!

        // 4-lane intersection asphalt + yellow center dividers
        g.fillStyle = "#3a424f";
        g.fillRect(-w, -76, w * 2, 152);
        g.fillRect(-86, -h, 172, h * 2);
        g.fillStyle = "#f2c94c";
        g.fillRect(-w, -4, w * 2, 3);
        g.fillRect(-w, 4, w * 2, 3);
        g.fillRect(-4, -h, 3, h * 2);
        g.fillRect(4, -h, 3, h * 2);

        // 4 corner city blocks + rooftops + sidewalks
        const blocks = [
          [-290, -220, 195, 134],
          [95, -220, 195, 134],
          [-290, 86, 195, 134],
          [95, 86, 195, 134],
        ];
        blocks.forEach(([bx, by, bw, bh]) => {
          g.fillStyle = "#949aa4";
          g.fillRect(bx, by, bw, bh);
          g.fillStyle = "#5f6875";
          g.fillRect(bx + 14, by + 14, bw - 28, bh - 28);
          // Rooftop AC units
          g.fillStyle = "#7c8694";
          g.fillRect(bx + 26, by + 24, 32, 22);
          g.fillRect(bx + 70, by + 28, 22, 18);
        });

        // Crisp white zebra crosswalk stripes on all 4 approaches
        g.fillStyle = "#e6edf5";
        for (let i = -3; i <= 3; i++) {
          g.fillRect(i * 22 - 5, -108, 11, 28);
          g.fillRect(i * 22 - 5, 80, 11, 28);
          g.fillRect(-118, i * 19 - 4, 28, 10);
          g.fillRect(90, i * 19 - 4, 28, 10);
        }

        // Tiny stopped cars & red bus visible from chopper altitude
        const cars = [
          [-165, -42, 36, 17, "#f5c22c"],
          [-215, -42, 34, 17, "#3b82f6"],
          [-180, 22, 58, 20, "#e0352b"], // red bus!
          [130, 24, 34, 17, "#f5c22c"],
          [178, -42, 36, 17, "#e5e7eb"],
          [-46, 118, 17, 34, "#22c55e"],
          [26, -155, 17, 34, "#f97316"],
        ];
        cars.forEach(([cx, cy, cw, ch, cc]) => {
          g.fillStyle = cc as string;
          g.fillRect(cx as number, cy as number, cw as number, ch as number);
        });

        // Two angled police cruisers with pulsing red/blue strobe halos
        const st = Math.floor(t * 7) % 2 === 0;
        const cruisers: [number, number, number][] = [[-54, -48, 0.5], [42, 46, -0.4]];
        cruisers.forEach(([px, py, rot], idx) => {
          g.save();
          g.translate(px, py);
          g.rotate(rot);
          g.fillStyle = "#111827";
          g.fillRect(-18, -9, 36, 18);
          g.fillStyle = "#f9fafb";
          g.fillRect(-8, -9, 16, 18);
          const colA = (st ? idx === 0 : idx === 1) ? "rgba(255,48,56,0.9)" : "rgba(42,135,255,0.9)";
          const grd = g.createRadialGradient(0, 0, 2, 0, 0, 46);
          grd.addColorStop(0, colA);
          grd.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = grd;
          g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill();
          g.restore();
        });

        // Glowing central subject / anomaly marker in the intersection
        const grd2 = g.createRadialGradient(0, 0, 2, 0, 0, 34);
        grd2.addColorStop(0, "rgba(255,250,210,1)");
        grd2.addColorStop(0.4, "rgba(255,160,50,0.65)");
        grd2.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd2;
        g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill();

        // Broadcast crosshair target reticle
        g.strokeStyle = "rgba(255,255,255,0.55)";
        g.lineWidth = 2;
        g.strokeRect(-42, -42, 84, 84);
        g.restore();

        // Broadcast HUD overlay: red LIVE bug + CHOPPER telemetry + crisp lower-third chyron
        g.fillStyle = "#e02424";
        g.fillRect(18, 18, 92, 34);
        g.fillStyle = "#ffffff";
        g.font = "900 21px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.fillText("● LIVE", 64, 42);

        g.fillStyle = "rgba(10,16,26,0.72)";
        g.fillRect(118, 18, 210, 34);
        g.fillStyle = "#dbeafe";
        g.font = "700 17px Consolas, monospace";
        g.textAlign = "left";
        g.fillText("SKYCAM 4 · ALT 420 FT", 128, 41);

        g.fillStyle = "#dc2626";
        g.fillRect(0, h - 54, 150, 54);
        g.fillStyle = "#ffffff";
        g.font = "900 22px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.fillText("BREAKING", 75, h - 20);

        g.fillStyle = "rgba(12,18,28,0.88)";
        g.fillRect(150, h - 54, w - 150, 54);
        g.fillStyle = "#ffffff";
        g.font = "800 22px 'Segoe UI', sans-serif";
        g.textAlign = "left";
        g.fillText(headline, 168, h - 20);
      } else {
        // Vibrant daytime news broadcast graphic
        const bg = g.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#1046a8");
        bg.addColorStop(1, "#1e7be0");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#e02424";
        g.fillRect(24, 24, 112, 42);
        g.fillStyle = "#ffffff";
        g.font = "900 26px 'Segoe UI', sans-serif";
        g.textAlign = "center";
        g.fillText("LIVE", 80, 54);
        g.font = "900 42px 'Segoe UI', sans-serif";
        g.textAlign = "left";
        g.fillText(headline.slice(0, 26), 28, 152);
        g.fillStyle = "#ffe46b";
        g.font = "700 28px 'Segoe UI', sans-serif";
        g.fillText(subline, 28, 212);
        g.fillStyle = "#ffffff";
        g.fillRect(0, h - 56, w, 56);
        g.fillStyle = "#102038";
        g.font = "800 24px 'Segoe UI', sans-serif";
        g.fillText(`ALERT · ${headline}`, 24, h - 20);
      }

      if (specks > 0.01) {
        const count = Math.floor(specks * 900);
        g.fillStyle = "#ffffff";
        for (let i = 0; i < count; i++) {
          g.fillRect(random(`bsx${fSeed}_${i}`) * w, random(`bsy${fSeed}_${i}`) * h, 3, 3);
        }
      }
    },
    [mode, headline, subline, specks, fSeed, t]
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={surfaceMat("#1a2029", "metal")}>
        <boxGeometry args={[width + 0.5, height + 0.5, 0.42]} />
      </mesh>
      <mesh position={[0, 0, 0.22]} userData={{ noAO: true }}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Working 3D traffic light mast-arm + pedestrian walk/don't-walk signal with emissive glow. */
export const TrafficSignalPost: React.FC<{
  position: V3;
  yaw?: number;
  state?: "green" | "yellow" | "red";
  walk?: boolean;
}> = ({ position, yaw = 0, state = "green", walk = true }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 3.1, 0]} castShadow material={surfaceMat("#2d3642", "metal")}>
      <cylinderGeometry args={[0.10, 0.13, 6.2, 8]} />
    </mesh>
    <mesh position={[2.4, 5.9, 0]} castShadow material={surfaceMat("#2d3642", "metal")}>
      <boxGeometry args={[4.8, 0.14, 0.14]} />
    </mesh>
    {/* Hanging 3-lamp signal head */}
    <group position={[3.6, 5.2, 0]}>
      <mesh castShadow material={surfaceMat("#1b212a", "paint")}>
        <boxGeometry args={[0.42, 1.15, 0.36]} />
      </mesh>
      {[
        { y: 0.34, on: state === "red", c: "#ff3030" },
        { y: 0.0, on: state === "yellow", c: "#ffd028" },
        { y: -0.34, on: state === "green", c: "#26e86b" },
      ].map((l, i) => (
        <mesh key={i} position={[0, l.y, 0.19]} userData={{ noAO: true }}>
          <circleGeometry args={[0.12, 12]} />
          <meshBasicMaterial color={l.on ? l.c : "#2a3038"} toneMapped={false} />
        </mesh>
      ))}
    </group>
    {/* Eye-level pedestrian WALK / STOP box */}
    <group position={[0.24, 2.45, 0]}>
      <mesh castShadow material={surfaceMat("#1b212a", "paint")}>
        <boxGeometry args={[0.34, 0.42, 0.24]} />
      </mesh>
      <mesh position={[0, 0, 0.13]} userData={{ noAO: true }}>
        <planeGeometry args={[0.22, 0.28]} />
        <meshBasicMaterial color={walk ? "#e8fff2" : "#ff5230"} toneMapped={false} />
      </mesh>
    </group>
  </group>
);
