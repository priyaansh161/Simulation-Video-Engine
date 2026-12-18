import React from "react";
import worldData from "../data/world_ind.json";

const DEG = Math.PI / 180;

export type LonLat = [number, number];

/** 3D spherical orthographic projection centered on (camLon, camLat) with sphere radius R at screen (cx, cy). */
export const projectGlobe = (
  lon: number,
  lat: number,
  camLon: number,
  camLat: number,
  R: number,
  cx = 960,
  cy = 540,
  alt = 1
): [number, number, number] => {
  const phi = lat * DEG;
  const phi0 = camLat * DEG;
  const dLam = (lon - camLon) * DEG;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosDLam = Math.cos(dLam);
  const sinDLam = Math.sin(dLam);

  // Depth z > 0 means visible front hemisphere
  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosDLam;
  const x = cx + R * alt * cosPhi * sinDLam;
  const y = cy - R * alt * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosDLam);
  return [x, y, z];
};

/** Great-circle interpolation (slerp) between two [lon, lat] points, u in [0..1]. */
export const greatCirclePoint = (a: LonLat, b: LonLat, u: number): LonLat => {
  const toVec = ([lon, lat]: LonLat): [number, number, number] => {
    const p = lat * DEG, l = lon * DEG;
    return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  };
  const va = toVec(a), vb = toVec(b);
  const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-5) return a;
  const sinO = Math.sin(omega);
  const s0 = Math.sin((1 - u) * omega) / sinO;
  const s1 = Math.sin(u * omega) / sinO;
  const x = va[0] * s0 + vb[0] * s1;
  const y = va[1] * s0 + vb[1] * s1;
  const z = va[2] * s0 + vb[2] * s1;
  return [Math.atan2(y, x) / DEG, Math.asin(Math.max(-1, Math.min(1, z))) / DEG];
};

export type GlobeArc = {
  from: LonLat;
  to: LonLat;
  color: string;
  width?: number;
  dashed?: boolean;
  progress?: number; // 0..1
  lift?: number;     // altitude boost at midpoint (e.g. 0.08)
  plane?: boolean;   // draw white airplane at progress tip
};

export type GlobePin = {
  pos: LonLat;
  label: string;
  color: string;
  dx?: number;
  dy?: number;
};


/** Colour themes. "night" = the original deep-space look; "day" = warm paper land on a pale sea, no space
 * backdrop (sits on a light page or inside a window). */
export const GLOBE_THEMES = {
  night: { space0: "#0D1729", space1: "#04070D", sea0: "#163052", sea1: "#0C1B33", sea2: "#060D1A", rim: "#38BDF8", rimOp: 0.35,
    land: "#18263A", landStroke: "#2B3F5C", grat: "#38BDF8", gratOp: 0.12, limbOp: 0.58, pinInk: "#F5F1E8", pinHalo: "#060D1A" },
  day: { space0: "#F4ECDF", space1: "#E9DFCF", sea0: "#D6E8EE", sea1: "#BFD8E2", sea2: "#9DBFCD", rim: "#FFFFFF", rimOp: 0.7,
    land: "#F6EEDF", landStroke: "#B7A587", grat: "#4E7387", gratOp: 0.16, limbOp: 0.22, pinInk: "#2A2724", pinHalo: "#FFFDF8" },
} as const;
export type GlobeTheme = keyof typeof GLOBE_THEMES;

/** Reusable 3D Earth Globe rendered from official world_ind.json with atmospheric rim glow,
 *  ocean shading, curved graticule, country highlights, great-circle flight arcs, and city pins. */
export const Globe3D: React.FC<{
  camLon: number;
  camLat: number;
  R?: number;
  cx?: number;
  cy?: number;
  highlights?: Record<string, { fill: string; stroke: string; sw?: number }>;
  arcs?: GlobeArc[];
  pins?: GlobePin[];
  theme?: GlobeTheme;
  /** draw the full-frame space backdrop + stars (default true) */
  backdrop?: boolean;
  children?: React.ReactNode;
}> = ({
  camLon,
  camLat,
  R = 445,
  cx = 960,
  cy = 540,
  highlights = {},
  arcs = [],
  pins = [],
  theme = "night",
  backdrop = true,
  children,
}) => {
  const P = GLOBE_THEMES[theme];
  const features = (worldData as any).features || [];

  // Build projected front-hemisphere country paths
  const countryPaths = React.useMemo(() => {
    const out: { key: string; d: string; fill: string; stroke: string; sw: number }[] = [];
    const stride = R > 900 ? 1 : 2; // full detail when zoomed in regionally!
    for (let fIdx = 0; fIdx < features.length; fIdx++) {
      const f = features[fIdx];
      const a3 = f.properties?.a3 || "";
      const hi = highlights[a3];
      const fill = hi?.fill ?? P.land;
      const stroke = hi?.stroke ?? P.landStroke;
      const sw = hi?.sw ?? (hi ? 2.2 : 0.9);
      const geom = f.geometry;
      if (!geom) continue;
      const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
      for (let pIdx = 0; pIdx < polys.length; pIdx++) {
        const ring = polys[pIdx][0];
        if (!ring || ring.length < 3) continue;
        // Quick visibility test: skip polygon if all sampled vertices are on the back side
        let anyFront = false;
        let d = "";
        let started = false;
        for (let i = 0; i < ring.length; i += stride) {
          const [lon, lat] = ring[i];
          const [x, y, z] = projectGlobe(lon, lat, camLon, camLat, R, cx, cy);
          if (z > -0.02) {
            anyFront = true;
            d += !started ? `M${x.toFixed(1)},${y.toFixed(1)}` : `L${x.toFixed(1)},${y.toFixed(1)}`;
            started = true;
          } else if (started) {
            // Clamp horizon edge cleanly
            d += `L${x.toFixed(1)},${y.toFixed(1)}`;
          }
        }
        if (anyFront && started) {
          d += "Z";
          out.push({ key: `${fIdx}-${pIdx}`, d, fill, stroke, sw });
        }
      }
    }
    return out;
  }, [camLon, camLat, R, cx, cy, features, highlights, P]);

  // Curved lat/lon graticule
  const graticule = React.useMemo(() => {
    const lines: string[] = [];
    const step = R > 900 ? 10 : 20;
    for (let lon = -180; lon < 180; lon += step) {
      let d = "", on = false;
      for (let lat = -80; lat <= 80; lat += 4) {
        const [x, y, z] = projectGlobe(lon, lat, camLon, camLat, R, cx, cy);
        if (z > 0) { d += on ? `L${x.toFixed(1)},${y.toFixed(1)}` : `M${x.toFixed(1)},${y.toFixed(1)}`; on = true; }
        else on = false;
      }
      if (d) lines.push(d);
    }
    for (let lat = -60; lat <= 60; lat += step) {
      let d = "", on = false;
      for (let lon = -180; lon <= 180; lon += 4) {
        const [x, y, z] = projectGlobe(lon, lat, camLon, camLat, R, cx, cy);
        if (z > 0) { d += on ? `L${x.toFixed(1)},${y.toFixed(1)}` : `M${x.toFixed(1)},${y.toFixed(1)}`; on = true; }
        else on = false;
      }
      if (d) lines.push(d);
    }
    return lines;
  }, [camLon, camLat, R, cx, cy]);

  return (
    <g>
      <defs>
        <clipPath id="globe3d-sphere-clip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        {/* Deep space background */}
        <radialGradient id="globe3d-space" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor={P.space0} />
          <stop offset="100%" stopColor={P.space1} />
        </radialGradient>
        {/* 3D Ocean lighting gradient */}
        <radialGradient id="globe3d-ocean" cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor={P.sea0} />
          <stop offset="55%" stopColor={P.sea1} />
          <stop offset="100%" stopColor={P.sea2} />
        </radialGradient>
        {/* Atmospheric blue rim glow */}
        <radialGradient id="globe3d-atmo" cx="50%" cy="50%" r="54%">
          <stop offset="86%" stopColor={P.rim} stopOpacity={0} />
          <stop offset="96%" stopColor={P.rim} stopOpacity={0.28} />
          <stop offset="100%" stopColor={P.rim} stopOpacity={0} />
        </radialGradient>
        {/* Limb shadow for true 3D spherical depth */}
        <radialGradient id="globe3d-limb" cx="42%" cy="38%" r="58%">
          <stop offset="72%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={P.limbOp} />
        </radialGradient>
      </defs>

      {/* Space backdrop + subtle deterministic stars */}
      {backdrop && <rect width={1920} height={1080} fill="url(#globe3d-space)" />}
      {backdrop && theme === "night" && R < 750 && (
        <g fill="#E2E8F0">
          {Array.from({ length: 75 }, (_, i) => {
            const sx = ((i * 197 + 43) % 1900) + 10;
            const sy = ((i * 131 + 29) % 1060) + 10;
            const sr = (i % 3) * 0.65 + 0.7;
            return <circle key={i} cx={sx} cy={sy} r={sr} opacity={0.22 + (i % 5) * 0.1} />;
          })}
        </g>
      )}

      {/* Outer atmospheric halo */}
      <circle cx={cx} cy={cy} r={R * 1.09} fill="url(#globe3d-atmo)" />

      {/* Ocean sphere */}
      <circle cx={cx} cy={cy} r={R} fill="url(#globe3d-ocean)" stroke={P.rim} strokeOpacity={P.rimOp} strokeWidth={2} />

      {/* Clipped 3D sphere contents: graticule + countries + limb shadow */}
      <g clipPath="url(#globe3d-sphere-clip)">
        <g fill="none" stroke={P.grat} strokeOpacity={P.gratOp} strokeWidth={1}>
          {graticule.map((d, i) => <path key={i} d={d} />)}
        </g>
        <g>
          {countryPaths.map((c) => (
            <path key={c.key} d={c.d} fill={c.fill} stroke={c.stroke} strokeWidth={c.sw} strokeLinejoin="round" />
          ))}
        </g>
        <circle cx={cx} cy={cy} r={R} fill="url(#globe3d-limb)" pointerEvents="none" />
      </g>

      {/* Great-Circle 3D Flight / Trade Arcs (lifted slightly above sphere!) */}
      {arcs.map((arc, aIdx) => {
        const prog = arc.progress ?? 1;
        const lift = arc.lift ?? 0.055;
        const steps = 64;
        const maxI = Math.max(1, Math.round(steps * prog));
        let d = "";
        let lastPt: [number, number] | null = null;
        let prevPt: [number, number] | null = null;
        for (let i = 0; i <= maxI; i++) {
          const u = i / steps;
          const [lon, lat] = greatCirclePoint(arc.from, arc.to, u);
          const alt = 1 + Math.sin(u * Math.PI) * lift;
          const [x, y, z] = projectGlobe(lon, lat, camLon, camLat, R, cx, cy, alt);
          if (z > -0.05) {
            d += !d ? `M${x.toFixed(1)},${y.toFixed(1)}` : `L${x.toFixed(1)},${y.toFixed(1)}`;
            prevPt = lastPt;
            lastPt = [x, y];
          }
        }
        const angle =
          lastPt && prevPt ? (Math.atan2(lastPt[1] - prevPt[1], lastPt[0] - prevPt[0]) * 180) / Math.PI : 0;
        return (
          <g key={aIdx}>
            <path
              d={d}
              fill="none"
              stroke={arc.color}
              strokeWidth={(arc.width ?? 5) * 2.4}
              strokeLinecap="round"
              opacity={0.22}
            />
            <path
              d={d}
              fill="none"
              stroke={arc.color}
              strokeWidth={arc.width ?? 5}
              strokeLinecap="round"
              strokeDasharray={arc.dashed ? "12 10" : undefined}
            />
            {arc.plane && lastPt && (
              <g transform={`translate(${lastPt[0]} ${lastPt[1]}) rotate(${angle}) scale(0.95)`}>
                <path
                  d="M-26 0 L14 -3 L32 0 L14 3 Z M-4 -2 L-14 -24 L-4 -24 L10 -2 Z M-4 2 L-14 24 L-4 24 L10 2 Z M-20 -2 L-28 -11 L-21 -11 L-13 -2 Z M-20 2 L-28 11 L-21 11 L-13 2 Z"
                  fill="#FFFFFF"
                />
              </g>
            )}
          </g>
        );
      })}

      {/* City Pins */}
      {pins.map((p) => {
        const [x, y, z] = projectGlobe(p.pos[0], p.pos[1], camLon, camLat, R, cx, cy);
        if (z <= 0) return null;
        return (
          <g key={p.label} transform={`translate(${x} ${y})`}>
            <circle r={13} fill={p.color} opacity={0.28} />
            <circle r={7} fill={p.color} stroke="#060D1A" strokeWidth={2.5} />
            <text
              x={p.dx ?? 16}
              y={p.dy ?? 6}
              fill={P.pinInk}
              fontFamily='"Courier New", Courier, monospace'
              fontSize={22}
              fontWeight="bold"
              stroke={P.pinHalo}
              strokeWidth={4}
              paintOrder="stroke"
            >
              {p.label}
            </text>
          </g>
        );
      })}

      {children}
    </g>
  );
};
