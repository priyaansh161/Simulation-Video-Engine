// Space building blocks: planets, Earth (official India borders), rings, stars, nebula, Milky Way, comets, small craft.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import { moonBump, marsBump, cloudTexture, earthTexture, europaTexture, jupiterTexture, marsTexture, moonTexture, ringTexture, saturnTexture, titanTexture } from "./planetTextures";

export type Vec3 = [number, number, number];

const TEX = { moon: moonTexture, mars: marsTexture, jupiter: jupiterTexture, saturn: saturnTexture, europa: europaTexture, titan: titanTexture } as const;

/** Textured sphere with optional atmosphere rim. spin = radians of rotation. */
export const Planet: React.FC<{ kind: keyof typeof TEX; position: Vec3; radius: number; spin?: number; tilt?: number; atmosphere?: string }> = ({ kind, position, radius, spin = 0, tilt = 0, atmosphere }) => (
  <group position={position} rotation={[tilt, 0, 0]}>
    <mesh rotation={[0, spin, 0]}><sphereGeometry args={[radius, 96, 64]} /><meshStandardMaterial map={TEX[kind]()} roughness={0.95} bumpMap={kind === "moon" ? moonBump() : kind === "mars" ? marsBump() : undefined} bumpScale={kind === "moon" || kind === "mars" ? 3 : 0} /></mesh>
    {atmosphere && <mesh><sphereGeometry args={[radius * 1.03, 64, 48]} /><meshBasicMaterial color={atmosphere} transparent opacity={0.18} side={THREE.BackSide} depthWrite={false} /></mesh>}
  </group>
);

/** Quaternion that turns the globe so (lat, lon) faces `toward` (default +Y). spin = extra turn about `toward`. */
export function faceLatLon(lat: number, lon: number, toward: Vec3 = [0, 1, 0], spin = 0) {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
  const dir = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)).normalize();
  const to = new THREE.Vector3(...toward).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(dir, to);
  return new THREE.Quaternion().setFromAxisAngle(to, spin).multiply(q);
}

/** Earth with clouds and a blue atmosphere glow. highlight = ISO numeric id (e.g. "356" India). quat orients the globe. */
export const Earth: React.FC<{ position: Vec3; radius: number; spin?: number; highlight?: string; clouds?: boolean; quat?: THREE.Quaternion; atmo?: boolean }> = ({ position, radius, spin = 0, highlight, clouds = true, quat, atmo = true }) => (
  <group position={position}>
    <group quaternion={quat ?? new THREE.Quaternion().setFromEuler(new THREE.Euler(0.41, spin, 0))}>
      <mesh><sphereGeometry args={[radius, 128, 96]} /><meshStandardMaterial map={earthTexture(highlight)} roughness={0.9} metalness={0} /></mesh>
      {clouds && <mesh rotation={[0, 0.7, 0]}><sphereGeometry args={[radius * 1.006, 96, 64]} /><meshStandardMaterial map={cloudTexture()} transparent depthWrite={false} roughness={1} /></mesh>}
    </group>
    {atmo && <mesh><sphereGeometry args={[radius * 1.025, 96, 64]} /><meshBasicMaterial color="#6fb6ff" transparent opacity={0.22} side={THREE.BackSide} depthWrite={false} /></mesh>}
    {atmo && <mesh><sphereGeometry args={[radius * 1.06, 64, 48]} /><meshBasicMaterial color="#4f9dff" transparent opacity={0.07} side={THREE.BackSide} depthWrite={false} /></mesh>}
  </group>
);

export const SaturnRings: React.FC<{ position: Vec3; radius: number; tilt?: number }> = ({ position, radius, tilt = 0.45 }) => {
  const geo = useMemo(() => {
    const g = new THREE.RingGeometry(radius * 1.25, radius * 2.3, 160, 1);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - radius * 1.25) / (radius * 1.05), 0.5); }
    return g;
  }, [radius]);
  return <mesh geometry={geo} position={position} rotation={[-Math.PI / 2 + tilt, 0, 0.15]}><meshBasicMaterial map={ringTexture()} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh>;
};

/** Deterministic star sphere. blueShift 0..1 bunches stars forward (-Z) and tints them (relativistic aberration). */
export const Stars: React.FC<{ count?: number; radius?: number; size?: number; blueShift?: number; seed?: string }> = ({ count = 4000, radius = 4e9, size = 1.6, blueShift = 0, seed = "s" }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), c = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      let z = random(`${seed}${i}z`) * 2 - 1; const a = random(`${seed}${i}a`) * Math.PI * 2;
      // aberration: cos(theta') = (cos + b) / (1 + b cos)  (forward = -Z)
      const b = blueShift * 0.995; const cz = -z; const czp = (cz + b) / (1 + b * cz); z = -czp;
      const r = Math.sqrt(1 - z * z);
      p[i * 3] = Math.cos(a) * r * radius; p[i * 3 + 1] = Math.sin(a) * r * radius; p[i * 3 + 2] = z * radius;
      const warm = random(`${seed}${i}t`), fwd = Math.max(0, czp);
      const col = new THREE.Color().setHSL(warm > 0.8 ? 0.08 : 0.6, 0.4 + blueShift * 0.5, 0.75 + random(`${seed}${i}l`) * 0.25);
      if (blueShift > 0) col.lerp(new THREE.Color(fwd > 0 ? "#8fd2ff" : "#ff7a5a"), blueShift * 0.7 * Math.abs(czp));
      c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
  }, [count, radius, blueShift, seed]);
  return <points geometry={geo} frustumCulled={false}><pointsMaterial vertexColors size={size} sizeAttenuation={false} transparent opacity={0.95} depthWrite={false} /></points>;
};

/** Soft glowing nebula: layered additive particles in pink, cyan and lavender. */
export const Nebula: React.FC<{ position: Vec3; size: number; t?: number; count?: number }> = ({ position, size, t = 0 }) => {
  // soft cloud sprite: many overlapping blurry blobs under a radial mask (gas, not confetti)
  const mk = (blobs: number, seed: string) => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    for (let i = 0; i < blobs; i++) {
      const x = 128 + (random(`${seed}x${i}`) - 0.5) * 150, y = 128 + (random(`${seed}y${i}`) - 0.5) * 150, r = 30 + random(`${seed}r${i}`) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${0.18 + random(`${seed}a${i}`) * 0.25})`); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
    g.globalCompositeOperation = "destination-in";
    const m = g.createRadialGradient(128, 128, 0, 128, 128, 128); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(0.6, "rgba(0,0,0,0.6)"); m.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = m; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  };
  const tex = useMemo(() => [mk(14, "nA"), mk(10, "nB"), mk(18, "nC")], []);
  const dot = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
  }, []);
  const ramp = (u: number) => { // hot white core -> pink -> violet -> blue rim
    const st = ["#fff3dc", "#ffb0cf", "#c26bff", "#5a7bff", "#2fb6ff"].map((x) => new THREE.Color(x)); const f = Math.min(0.999, Math.max(0, u)) * (st.length - 1), i = Math.floor(f);
    return st[i].clone().lerp(st[i + 1], f - i);
  };
  const layer = (n: number, seed: string, rMax: number, flat: number) => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const lobe = Math.floor(random(`${seed}${i}l`) * 4), la = lobe * 1.6 + 0.4, lc = [Math.cos(la) * 0.22, Math.sin(la * 1.3) * 0.12, Math.sin(la) * 0.2];
      const r = Math.pow(random(`${seed}${i}r`), 0.9) * rMax, a = random(`${seed}${i}a`) * Math.PI * 2, e = Math.acos(random(`${seed}${i}e`) * 2 - 1);
      const x = lc[0] + Math.sin(e) * Math.cos(a) * r, y = lc[1] + Math.cos(e) * r * flat, z = lc[2] + Math.sin(e) * Math.sin(a) * r;
      p[i * 3] = x * size; p[i * 3 + 1] = y * size; p[i * 3 + 2] = z * size;
      const col = ramp(Math.hypot(x, z) / 0.5 + (random(`${seed}${i}c`) - 0.5) * 0.35); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
  };
  const clouds = useMemo(() => [layer(70, "ca", 0.5, 0.55), layer(70, "cb", 0.4, 0.5), layer(60, "cc", 0.55, 0.6)], [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const stars = useMemo(() => layer(1800, "st", 0.55, 0.6), [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const core = useMemo(() => layer(14, "co", 0.05, 0.6), [size]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={position} rotation={[0.15, t * 0.02, 0]}>
      {clouds.map((g, i) => <points key={i} geometry={g} frustumCulled={false}><pointsMaterial map={tex[i]} vertexColors size={size * (0.55 + i * 0.12)} sizeAttenuation transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} /></points>)}
      <points geometry={stars} frustumCulled={false}><pointsMaterial map={dot} vertexColors size={size * 0.012} sizeAttenuation transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <points geometry={core} frustumCulled={false}><pointsMaterial map={dot} color="#fff6e0" size={size * 0.07} sizeAttenuation transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    </group>
  );
};

/** The Milky Way seen from outside: a flat spiral of particles with a bright core. */
export const MilkyWay: React.FC<{ position: Vec3; size: number; count?: number }> = ({ position, size, count = 12000 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), c = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const arm = Math.floor(random(`mw${i}a`) * 4), r = Math.pow(random(`mw${i}r`), 0.6), th = arm * (Math.PI / 2) + r * 5.5 + (random(`mw${i}j`) - 0.5) * 0.6;
      p[i * 3] = Math.cos(th) * r * size; p[i * 3 + 1] = (random(`mw${i}y`) - 0.5) * size * 0.04 * (1 - r * 0.8); p[i * 3 + 2] = Math.sin(th) * r * size;
      const col = new THREE.Color(r < 0.18 ? "#ffe6b8" : random(`mw${i}c`) > 0.6 ? "#bfe3ff" : "#f7c6ec"); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
  }, [count, size]);
  return <points geometry={geo} position={position} rotation={[0.5, 0, 0.2]} frustumCulled={false}><pointsMaterial vertexColors size={2} sizeAttenuation={false} transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

/** A star as a glowing ball (bloom does the rest). */
export const Star: React.FC<{ position: Vec3; radius: number; color: string }> = ({ position, radius, color }) => (
  <group position={position}>
    <mesh><sphereGeometry args={[radius, 32, 24]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
    <mesh><sphereGeometry args={[radius * 1.8, 32, 24]} /><meshBasicMaterial color={color} transparent opacity={0.15} toneMapped={false} depthWrite={false} /></mesh>
  </group>
);

/** Icy comet nucleus with a faint tail pointing away from +X (the Sun side). */
export const Comet: React.FC<{ position: Vec3; size: number; seed: string }> = ({ position, size, seed }) => (
  <group position={position}>
    <mesh scale={[1, 0.75 + random(seed) * 0.3, 0.85]}><icosahedronGeometry args={[size, 1]} /><meshStandardMaterial color="#c9d4de" roughness={1} flatShading /></mesh>
  </group>
);

/** International Space Station (simplified): truss, modules, solar arrays. */
export const ISS: React.FC<{ position: Vec3; rotY?: number; scale?: number }> = ({ position, rotY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={scale}>
    <mesh><boxGeometry args={[108, 2, 2]} /><meshStandardMaterial color="#cfd6dd" metalness={0.6} roughness={0.4} /></mesh>
    {[-1, 1].map((s) => [-46, -30, 30, 46].map((x) => (
      <mesh key={`${s}${x}`} position={[x, 0, s * 18]}><boxGeometry args={[12, 0.3, 34]} /><meshStandardMaterial color="#1f3f7a" metalness={0.8} roughness={0.25} emissive="#1f3f7a" emissiveIntensity={0.15} /></mesh>
    )))}
    <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}><cylinderGeometry args={[2.2, 2.2, 50, 16]} /><meshStandardMaterial color="#e8ebee" metalness={0.4} roughness={0.5} /></mesh>
    <mesh position={[0, 0, 8]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2, 2, 16, 16]} /><meshStandardMaterial color="#e8ebee" /></mesh>
  </group>
);

/** Voyager 1: dish, bus, booms. */
export const Voyager: React.FC<{ position: Vec3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0.3, rotY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.85, 0.4, 0.5, 32, 1, true]} /><meshStandardMaterial color="#f2f2f2" side={THREE.DoubleSide} metalness={0.3} /></mesh>
    <mesh position={[0, 0, -0.9]}><cylinderGeometry args={[0.9, 0.9, 0.5, 10]} /><meshStandardMaterial color="#8a7b52" metalness={0.6} /></mesh>
    <mesh position={[3.5, 0, -0.9]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 6, 6]} /><meshStandardMaterial color="#ccc" /></mesh>
    <mesh position={[-2.5, -0.5, -0.9]} rotation={[0, 0, Math.PI / 2.4]}><cylinderGeometry args={[0.08, 0.08, 4, 6]} /><meshStandardMaterial color="#ccc" /></mesh>
    <mesh position={[0, 6.5, -0.9]}><cylinderGeometry args={[0.03, 0.03, 13, 4]} /><meshStandardMaterial color="#ddd" /></mesh>
  </group>
);

/** Passenger jet (simplified), faces +X. */
export const Airliner: React.FC<{ position: Vec3; rotY?: number; scale?: number }> = ({ position, rotY = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[2, 34, 6, 16]} /><meshStandardMaterial color="#f4f6f8" metalness={0.3} roughness={0.4} /></mesh>
    <mesh position={[-1, -0.6, 0]}><boxGeometry args={[8, 0.4, 36]} /><meshStandardMaterial color="#e3e7ec" /></mesh>
    <mesh position={[-16, 3, 0]}><boxGeometry args={[5, 6, 0.4]} /><meshStandardMaterial color="#d8352a" /></mesh>
    <mesh position={[-16, 0.5, 0]}><boxGeometry args={[4, 0.3, 12]} /><meshStandardMaterial color="#e3e7ec" /></mesh>
  </group>
);

/** Paraglider wing + pilot. */
export const Paraglider: React.FC<{ position: Vec3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 7, 0]} rotation={[0, 0, 0]} scale={[1, 0.25, 0.35]}><sphereGeometry args={[6, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ff8a3d" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0, 0]}><capsuleGeometry args={[0.3, 0.8, 4, 8]} /><meshStandardMaterial color="#2b3a55" /></mesh>
  </group>
);

/** Weather balloon with payload. */
export const WeatherBalloon: React.FC<{ position: Vec3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 6, 0]}><sphereGeometry args={[4, 24, 18]} /><meshStandardMaterial color="#f3f0e8" transparent opacity={0.85} roughness={0.3} /></mesh>
    <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.01, 0.01, 6, 4]} /><meshBasicMaterial color="#ddd" /></mesh>
    <mesh position={[0, -2.3, 0]}><boxGeometry args={[0.4, 0.3, 0.3]} /><meshStandardMaterial color="#e2574c" /></mesh>
  </group>
);

/** Layer of soft cloud puffs at a given height (relative to the group). */
export const CloudLayer: React.FC<{ y: number; radius: number; count?: number; size?: number; opacity?: number }> = ({ y, radius, count = 700, size = 900, opacity = 0.85 }) => {
  const sprite = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
    for (let i = 0; i < 9; i++) { const x = 30 + random(`cl${i}x`) * 68, yy = 40 + random(`cl${i}y`) * 48, r = 18 + random(`cl${i}r`) * 26;
      const gr = g.createRadialGradient(x, yy, 0, x, yy, r); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    return new THREE.CanvasTexture(c);
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { const a = random(`cy${i}a`) * Math.PI * 2, r = Math.sqrt(random(`cy${i}r`)) * radius; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = y + (random(`cy${i}h`) - 0.5) * size * 0.4; p[i * 3 + 2] = Math.sin(a) * r; }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, [count, radius, y, size]);
  return <points geometry={geo} frustumCulled={false}><pointsMaterial map={sprite} size={size} sizeAttenuation transparent opacity={opacity} depthWrite={false} color="#ffffff" /></points>;
};

/** Put once inside every ThreeCanvas that uses real planet textures: lets late-loading textures trigger a redraw before the frame is captured. */
export const FrameKick: React.FC = () => { const advance = useThree((s) => s.advance); (window as any).__r3fAdvance = advance; return null; };
