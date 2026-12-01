// FLAT LOW-POLY TORNADO VISUALS (engine v4):
// Stacked faceted twisting funnel rings, translucent wind sheath, dense multi-layer billowing
// low-poly dust clouds (ground skirt, inflow billows, rising helical dust plumes),
// lowered rotating wall-cloud + supercell deck, and instanced swirling fine debris.
// Strictly matches Awkward Scale's flat-shaded faceted aesthetic (no photorealistic smoke sprites).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";

export type TornadoTheme = "storm" | "dust" | "jungle";

export type TornadoFXProps = {
  center: [number, number];
  coreRadius: number;
  windSpeed: number;
  height: number;
  t: number;
  spin?: 1 | -1;
  theme?: TornadoTheme;
};

const TIERS = 22;
const BASE_DUST_COUNT = 260;
const PLUME_DUST_COUNT = 156;
const CLOUD_COUNT = 34;
const SWIRL_DEBRIS = 280;

const THEME_PAL: Record<TornadoTheme, {
  core: [string, string, string];
  sheath: [string, string];
  dust: string[];
  plume: string[];
  dustEmissive: string;
  clouds: [string, string, string];
  debris: string[];
}> = {
  storm: {
    core: ["#6d747d", "#596473", "#424d5c"],
    sheath: ["#9ab5c9", "#b8c4d0"],
    dust: ["#b5afa5", "#c7c1b6", "#9e9a92", "#aeb5bc", "#d4cec4"],
    plume: ["#b8bec4", "#a3abb3", "#cad0d6", "#949ca6"],
    dustEmissive: "#4f5256",
    clouds: ["#2e3947", "#3b4757", "#4f5c6e"],
    debris: ["#58b04a", "#3f9a3a", "#b84a39", "#d9c7a8", "#9aa7b4", "#5a3b2a", "#7c8ea0", "#4d5b73"],
  },
  dust: {
    core: ["#b58d5b", "#9e784b", "#7d5e3b"],
    sheath: ["#d9b98c", "#c9a473"],
    dust: ["#d6ad78", "#e3bf8f", "#c4965e", "#ebd0a7", "#ba8952"],
    plume: ["#deb785", "#cfa46f", "#ebd0a7", "#c29561"],
    dustEmissive: "#6b5134",
    clouds: ["#5c4733", "#705840", "#8a6f53"],
    debris: ["#c99f6b", "#b0633b", "#9e8b52", "#4d8a3f", "#8a5a3a", "#d9c29a", "#c95b3c", "#6e4a30"],
  },
  jungle: {
    core: ["#4a5e5a", "#3d524e", "#2d3f3c"],
    sheath: ["#7da399", "#9ebdb5"],
    dust: ["#82967e", "#97ab94", "#70856d", "#a6b5a3", "#8c7f68"],
    plume: ["#8fa69b", "#7c9489", "#a9bfb4", "#6e857b"],
    dustEmissive: "#3a4a42",
    clouds: ["#1f302e", "#2c403d", "#3d5450"],
    debris: ["#1e6b24", "#2f8a32", "#46a845", "#6bbd54", "#785035", "#c9a45a", "#389e3c", "#a6754b"],
  },
};

function smooth01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

export const TornadoFX: React.FC<TornadoFXProps> = ({
  center,
  coreRadius,
  windSpeed,
  height,
  t,
  spin = 1,
  theme = "storm",
}) => {
  const pal = THEME_PAL[theme];
  const [cx, cz] = center;
  const intensity = Math.min(1, Math.max(0, (windSpeed - 20) / 130));
  const spinRate = (1.6 + intensity * 4.5) * spin;

  // Deterministic helical spine matching vortexField() wobble
  const spineAt = (y: number): [number, number] => {
    const hFrac = Math.min(1.15, y / Math.max(10, height));
    const wobX = Math.sin(t * 1.4 + y * 0.045) * coreRadius * 0.14 * hFrac;
    const wobZ = Math.cos(t * 1.15 + y * 0.04) * coreRadius * 0.14 * hFrac;
    return [cx + wobX, cz + wobZ];
  };

  // Funnel radius profile helper (shared by tiers, dust plumes, and debris)
  const funnelRadiusAt = (f: number) =>
    coreRadius * (0.42 + 0.58 * Math.pow(f, 0.8) + 1.45 * Math.pow(f, 2.4));

  const tiers = useMemo(() => Array.from({ length: TIERS }, (_, i) => i), []);

  // Dense multi-zone low-poly base dust cloud seeds (many crisp medium puffs = frothy clouds, never boulders):
  //   zone 0 (105): tight inner touchdown collar hugging the lower funnel
  //   zone 1 (95): billowing mid debris/dust skirt rolling outward
  //   zone 2 (60): low ground-skimming inflow dust wisps racing along the floor
  const baseDustSeeds = useMemo(() => Array.from({ length: BASE_DUST_COUNT }, (_, i) => {
    const zone = i < 105 ? 0 : i < 200 ? 1 : 2;
    const rK = zone === 0
      ? 0.36 + random(`bdr${i}`) * 0.68
      : zone === 1
        ? 0.85 + random(`bdr${i}`) * 0.72
        : 1.25 + random(`bdr${i}`) * 0.85;
    return {
      zone,
      a0: random(`bda${i}`) * Math.PI * 2,
      h0: random(`bdh${i}`),
      rK,
      spd: 0.65 + random(`bds${i}`) * 0.8,
      sizeK: 0.62 + random(`bdz${i}`) * 0.72,
      flatY: zone === 2 ? (0.38 + random(`bdy${i}`) * 0.22) : (0.62 + random(`bdy${i}`) * 0.32),
      squashX: 0.95 + random(`bdx${i}`) * 0.42,
      rotSpd: 0.7 + random(`bdo${i}`) * 1.4,
      ci: Math.floor(random(`bdc${i}`) * 5),
    };
  }), []);

  // Rising helical dust & condensation plumes wrapping the funnel wall from base to wall cloud
  const plumeSeeds = useMemo(() => Array.from({ length: PLUME_DUST_COUNT }, (_, i) => ({
    a0: random(`pla${i}`) * Math.PI * 2,
    h0: random(`plh${i}`),
    rK: 0.88 + random(`plr${i}`) * 0.56,
    spd: 0.55 + random(`pls${i}`) * 0.8,
    riseSpd: 0.7 + random(`plu${i}`) * 0.65,
    sizeK: 0.58 + random(`plz${i}`) * 0.72,
    flatY: 0.55 + random(`ply${i}`) * 0.34,
    ci: Math.floor(random(`plc${i}`) * 4),
  })), []);

  // 3-ring supercell deck: ring 0 lowered wall cloud collar, ring 1 inner meso-deck, ring 2 wide anvil
  const clouds = useMemo(() => Array.from({ length: CLOUD_COUNT }, (_, i) => {
    const ring = i < 10 ? 0 : i < 20 ? 1 : 2;
    const countInRing = ring === 2 ? 14 : 10;
    const idxInRing = ring === 0 ? i : ring === 1 ? i - 10 : i - 20;
    const a0 = (idxInRing / countInRing) * Math.PI * 2 + random(`tca${i}`) * 0.35;
    return {
      a0,
      ring,
      rK: ring === 0
        ? 0.55 + random(`tcr${i}`) * 0.52
        : ring === 1
          ? 1.05 + random(`tcr${i}`) * 0.75
          : 1.85 + random(`tcr${i}`) * 1.55,
      yOff: ring === 0
        ? -11 + random(`tcy${i}`) * 7
        : ring === 1
          ? -3 + random(`tcy${i}`) * 7
          : 4 + random(`tcy${i}`) * 11,
      sx: (ring === 0 ? 1.05 : 1.35) + random(`tcsx${i}`) * 1.1,
      sy: (ring === 0 ? 0.58 : 0.44) + random(`tcsy${i}`) * 0.28,
      sz: (ring === 0 ? 1.05 : 1.2) + random(`tcsz${i}`) * 1.05,
    };
  }), []);

  const baseDustRef = useRef<THREE.InstancedMesh>(null!);
  const plumeDustRef = useRef<THREE.InstancedMesh>(null!);
  const swirlRef = useRef<THREE.InstancedMesh>(null!);

  const swirlSeeds = useMemo(() => Array.from({ length: SWIRL_DEBRIS }, (_, i) => ({
    a0: random(`sda${i}`) * Math.PI * 2,
    h0: random(`sdh${i}`),
    rK: 0.78 + random(`sdr${i}`) * 1.15,
    spd: 0.7 + random(`sds${i}`) * 0.9,
    sx: 0.22 + random(`sdx${i}`) * 0.65,
    sy: 0.08 + random(`sdy${i}`) * 0.28,
    sz: 0.22 + random(`sdz${i}`) * 0.55,
    ci: i % 8,
  })), []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    // Sub-linear puff scaling so clouds stay frothy & multi-faceted at EF5 instead of turning into boulders
    const puffUnit = 0.75 + Math.pow(Math.max(1, coreRadius), 0.56) * (0.78 + intensity * 0.24);
    const collarH = Math.max(7, Math.min(height * 0.28, 6 + coreRadius * 1.15 + intensity * 10));

    // 1. Update dense multi-zone base dust cloud skirt
    const bd = baseDustRef.current;
    if (bd) {
      for (let i = 0; i < BASE_DUST_COUNT; i++) {
        const s = baseDustSeeds[i];
        const cycleRate = (s.zone === 0 ? 0.26 : s.zone === 1 ? 0.19 : 0.15) * (0.8 + intensity * 0.7) * s.spd;
        const life = (s.h0 + t * cycleRate) % 1;
        const env = smooth01(life / 0.18) * (1 - smooth01((life - 0.68) / 0.32));

        let y: number;
        let r: number;
        let puffScale: number;

        if (s.zone === 0) {
          // Inner churning touchdown collar rising up the lower funnel
          y = 0.35 + life * collarH;
          const [sx, sz] = spineAt(y);
          r = coreRadius * s.rK * (0.8 + 0.52 * life) * (1 + 0.12 * Math.sin(t * 2.6 + i));
          const ang = s.a0 + t * spinRate * 1.14 * s.spd;
          puffScale = puffUnit * s.sizeK * (0.62 + 0.62 * env);
          dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
          dummy.rotation.set(t * s.rotSpd + i, ang + t * 0.5, t * 0.7 * s.rotSpd);
        } else if (s.zone === 1) {
          // Thick boiling debris skirt billowing outward & upward around the touchdown core
          y = 0.3 + Math.pow(life, 0.85) * collarH * 0.52;
          const [sx, sz] = spineAt(y * 0.6);
          r = coreRadius * s.rK * (0.85 + 0.38 * life) * (1 + 0.14 * Math.sin(t * 2.1 + i));
          const ang = s.a0 + t * spinRate * 0.88 * s.spd;
          puffScale = puffUnit * s.sizeK * (0.68 + 0.68 * env) * (0.82 + intensity * 0.3);
          dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
          dummy.rotation.set(t * 0.8 * s.rotSpd + i, ang, t * 0.55 * s.rotSpd);
        } else {
          // Ground-skimming inflow dust wisps spiraling inward along the floor
          const inward = 1 - life;
          y = 0.25 + (1 - inward) * (1.6 + coreRadius * 0.1) + Math.sin(t * 3.0 + i) * 0.22;
          r = coreRadius * (0.8 + s.rK * (0.38 + 0.62 * inward));
          const ang = s.a0 + t * spinRate * 0.64 * s.spd;
          puffScale = puffUnit * s.sizeK * (0.58 + 0.58 * env) * (0.75 + intensity * 0.35);
          dummy.position.set(cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r);
          dummy.rotation.set(i * 0.7, ang, t * 0.4 * s.rotSpd);
        }

        dummy.scale.set(
          Math.max(0.01, puffScale * s.squashX),
          Math.max(0.01, puffScale * s.flatY),
          Math.max(0.01, puffScale),
        );
        dummy.updateMatrix();
        bd.setMatrixAt(i, dummy.matrix);
        bd.setColorAt(i, tmpColor.set(pal.dust[s.ci % pal.dust.length]));
      }
      bd.instanceMatrix.needsUpdate = true;
      if (bd.instanceColor) bd.instanceColor.needsUpdate = true;
    }

    // 2. Update rising helical dust & vapor plumes climbing up the funnel wall
    const pl = plumeDustRef.current;
    if (pl) {
      const plumeUnit = 0.7 + Math.pow(Math.max(1, coreRadius), 0.58) * (0.82 + intensity * 0.25);
      for (let i = 0; i < PLUME_DUST_COUNT; i++) {
        const p = plumeSeeds[i];
        const hFrac = (p.h0 + t * (0.075 + intensity * 0.11) * p.riseSpd) % 1;
        const y = 1.2 + hFrac * height * 0.88;
        const [sx, sz] = spineAt(y);
        const r = funnelRadiusAt(hFrac) * p.rK * (1 + 0.12 * Math.sin(t * 2.4 + i));
        const ang = p.a0 + t * spinRate * (1.18 - hFrac * 0.52) * p.spd;
        const env = smooth01(hFrac / 0.1) * (1 - smooth01((hFrac - 0.76) / 0.24));
        const sc = plumeUnit * p.sizeK * (0.55 + 0.85 * Math.pow(hFrac, 0.45)) * env * (0.8 + intensity * 0.35);
        dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
        dummy.rotation.set(t * 1.1 * p.spd + i, ang, t * 0.85 * p.spd);
        dummy.scale.set(Math.max(0.01, sc * 1.22), Math.max(0.01, sc * p.flatY), Math.max(0.01, sc));
        dummy.updateMatrix();
        pl.setMatrixAt(i, dummy.matrix);
        pl.setColorAt(i, tmpColor.set(pal.plume[p.ci % pal.plume.length]));
      }
      pl.instanceMatrix.needsUpdate = true;
      if (pl.instanceColor) pl.instanceColor.needsUpdate = true;
    }

    // 3. Update fine swirling debris splinters/leaves
    const im = swirlRef.current;
    if (im) {
      for (let i = 0; i < SWIRL_DEBRIS; i++) {
        const sd = swirlSeeds[i];
        const hFrac = (sd.h0 + t * (0.09 + intensity * 0.14) * sd.spd) % 1;
        const y = 0.4 + hFrac * height * 0.92;
        const [sx, sz] = spineAt(y);
        const rFunnel = coreRadius * (0.62 + 0.95 * Math.pow(hFrac, 1.35)) * sd.rK;
        const ang = sd.a0 + t * spinRate * (1.25 - hFrac * 0.45) * sd.spd;
        dummy.position.set(sx + Math.cos(ang) * rFunnel, y, sz + Math.sin(ang) * rFunnel);
        dummy.rotation.set(t * 4 * sd.spd + i, ang, t * 3.1 * sd.spd);
        const sc = (0.65 + intensity * 1.1) * (1 - Math.max(0, (hFrac - 0.85) / 0.15) * 0.7);
        dummy.scale.set(sd.sx * sc, sd.sy * sc, sd.sz * sc);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, tmpColor.set(pal.debris[sd.ci]));
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  });

  const tierH = height / TIERS;
  // Brief deterministic storm lightning flicker in the supercell clouds at high intensity (EF4-EF5+)
  const lightning = intensity > 0.55 && (Math.sin(t * 17.3) * Math.sin(t * 29.7) > 0.93) ? 1 : 0;

  return (
    <group>
      {/* 1. Core twisting faceted funnel */}
      {tiers.map((i) => {
        const y0 = i * tierH;
        const y1 = (i + 1) * tierH;
        const yMid = (y0 + y1) / 2;
        const f0 = y0 / height;
        const f1 = y1 / height;
        const r0 = funnelRadiusAt(f0);
        const r1 = funnelRadiusAt(f1);
        const [sx, sz] = spineAt(yMid);
        const rotY = t * spinRate * (1.35 - f0 * 0.6) + i * 0.48;
        const coreColor = i < 4 ? pal.core[0] : i < 14 ? pal.core[1] : pal.core[2];
        return (
          <group key={i} position={[sx, yMid, sz]} rotation={[0, rotY, 0]}>
            {/* Solid-feel inner funnel core */}
            <mesh castShadow>
              <cylinderGeometry args={[r1 * 0.82, r0 * 0.82, tierH * 1.12, 9]} />
              <meshStandardMaterial color={coreColor} flatShading roughness={1} transparent opacity={0.82} />
            </mesh>
            {/* Outer translucent swirling wind sheath */}
            <mesh rotation={[0, -rotY * 0.4, 0]}>
              <cylinderGeometry args={[r1 * 1.24, r0 * 1.24, tierH * 1.08, 9, 1, true]} />
              <meshStandardMaterial
                color={i % 3 === 0 && intensity > 0.45 ? pal.sheath[0] : pal.sheath[1]}
                flatShading
                roughness={1}
                transparent
                opacity={0.22 + intensity * 0.12}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {/* 2a. Dense billowing low-poly ground dust skirt, touchdown collar & inflow billows (soft translucent cloud layer) */}
      <instancedMesh ref={baseDustRef} args={[undefined, undefined, BASE_DUST_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          flatShading
          roughness={1}
          emissive={pal.dustEmissive}
          emissiveIntensity={0.28}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </instancedMesh>

      {/* 2b. Rising helical low-poly dust & condensation plumes spiraling up the funnel wall */}
      <instancedMesh ref={plumeDustRef} args={[undefined, undefined, PLUME_DUST_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          flatShading
          roughness={1}
          emissive={pal.dustEmissive}
          emissiveIntensity={0.22}
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </instancedMesh>

      {/* 3. Lowered wall-cloud collar + supercell rotating storm-cloud deck at the top of the funnel */}
      {clouds.map((cl, i) => {
        const [topX, topZ] = spineAt(height);
        const rotFactor = cl.ring === 0 ? 0.48 : cl.ring === 1 ? 0.26 : 0.13;
        const ang = cl.a0 + t * spin * rotFactor;
        const cloudScale = Math.max(12, coreRadius * 2.15);
        const r = cloudScale * cl.rK;
        return (
          <mesh
            key={`cl${i}`}
            position={[topX + Math.cos(ang) * r, height + cl.yOff, topZ + Math.sin(ang) * r]}
            rotation={[0, ang, 0]}
            scale={[cloudScale * 0.66 * cl.sx, cloudScale * 0.44 * cl.sy, cloudScale * 0.66 * cl.sz]}
          >
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={lightning && cl.ring <= 1 ? "#8fb5d9" : pal.clouds[cl.ring]}
              emissive={lightning && cl.ring <= 1 ? "#7fe9ff" : "#000000"}
              emissiveIntensity={lightning ? 0.55 : 0}
              flatShading
              roughness={1}
            />
          </mesh>
        );
      })}

      {/* 4. Swirling flat fine debris particles (leaves, splinters, shingles) */}
      <instancedMesh ref={swirlRef} args={[undefined, undefined, SWIRL_DEBRIS]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial flatShading roughness={1} />
      </instancedMesh>
    </group>
  );
};
