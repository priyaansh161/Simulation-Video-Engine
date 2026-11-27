import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
// Natural Earth 10m, India point-of-view (official Indian boundaries incl. all of J&K and Ladakh, all islands),
// simplified by scripts/simplify_map.py. Never switch back to the de-facto world-atlas file for India maps.
import world from "../data/world_ind.json";
import { C } from "../theme";

const countries = world as unknown as FeatureCollection<Geometry, { name: string; a3: string }>;

/**
 * Orthographic globe from Natural Earth data.
 * Camera: centre on [lon, lat] with `zoom` (1 = whole globe fits ~80% of height).
 * Highlight countries by ISO numeric id (e.g. "356" India).
 */
export const Globe: React.FC<{
  lon: number; lat: number; zoom: number;
  highlight?: Record<string, string>; // id -> colour
  pulse?: number; // 0..1 glow pulse on highlighted
  cx?: number; cy?: number;
}> = ({ lon, lat, zoom, highlight = {}, pulse = 0, cx, cy }) => {
  const { width, height } = useVideoConfig();
  const X = cx ?? width / 2, Y = cy ?? height / 2;
  const r = height * 0.4 * zoom;
  const proj = useMemo(() => geoOrthographic().clipAngle(90), []);
  proj.translate([X, Y]).scale(r).rotate([-lon, -lat]);
  const path = geoPath(proj);
  const grat = geoGraticule10();

  return (
    <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="ocean" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1b8fd0" /><stop offset="70%" stopColor="#0d4a8c" /><stop offset="100%" stopColor="#0a2a5e" />
        </radialGradient>
        <filter id="landGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* atmosphere halo */}
      <circle cx={X} cy={Y} r={r * 1.06} fill="none" stroke={C.cyan} strokeWidth={r * 0.05} opacity={0.18} style={{ filter: "blur(14px)" }} />
      <circle cx={X} cy={Y} r={r} fill="url(#ocean)" stroke={C.cyanCore} strokeWidth={2.5} strokeOpacity={0.6} />
      <path d={path(grat) ?? ""} fill="none" stroke={C.cyanCore} strokeOpacity={0.1} strokeWidth={1} />
      <g>
        {countries.features.map((f) => {
          const id = String((f as any).id);
          const hl = highlight[id];
          return (
            <path key={id + f.properties.name} d={path(f) ?? ""}
              fill={hl ?? "#2c7fb8"} fillOpacity={hl ? 0.95 : 0.55}
              stroke={hl ? C.text : C.cyanCore} strokeOpacity={hl ? 1 : 0.35} strokeWidth={hl ? 2.5 : 0.8}
              filter={hl ? "url(#landGlow)" : undefined}
              style={hl ? { filter: `drop-shadow(0 0 ${10 + pulse * 24}px ${hl})` } : undefined} />
          );
        })}
      </g>
      {/* terminator-ish shading for depth */}
      <circle cx={X} cy={Y} r={r} fill="url(#shade)" />
      <defs>
        <radialGradient id="shade" cx="30%" cy="25%" r="85%">
          <stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#020c22" stopOpacity={0.55} />
        </radialGradient>
      </defs>
    </svg>
  );
};

/** Screen position of a lon/lat on the same globe camera (for labels and pins). */
export function project(lon: number, lat: number, cam: { lon: number; lat: number; zoom: number }, width: number, height: number) {
  const p = geoOrthographic().clipAngle(90).translate([width / 2, height / 2]).scale(height * 0.4 * cam.zoom).rotate([-cam.lon, -cam.lat]);
  return p([lon, lat]);
}
