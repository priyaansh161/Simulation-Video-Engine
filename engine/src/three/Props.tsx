// Low-poly props and landmarks (stylised, recognisable silhouettes; heights are real).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";

const M: React.FC<{ c: string; e?: string; ei?: number; r?: number; m?: number }> = ({ c, e, ei = 0, r = 0.7, m = 0.05 }) => (
  <meshStandardMaterial color={c} emissive={e ?? "#000"} emissiveIntensity={ei} roughness={r} metalness={m} flatShading />
);

/** Hatchback, 1.5 m tall. Faces +x. */
export const Car: React.FC<{ position: THREE.Vector3Tuple; color?: string; rotY?: number }> = ({ position, color = "#e2574c", rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.55, 0]}><boxGeometry args={[4.1, 0.7, 1.8]} /><M c={color} m={0.3} r={0.4} /></mesh>
    <mesh position={[-0.2, 1.15, 0]}><boxGeometry args={[2.3, 0.65, 1.6]} /><M c="#1d2a3d" m={0.6} r={0.15} /></mesh>
    {[[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.32, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.25, 12]} /><M c="#111" /></mesh>
    ))}
    <mesh position={[2.06, 0.62, 0.55]}><boxGeometry args={[0.04, 0.15, 0.3]} /><meshBasicMaterial color="#fff6d8" /></mesh>
    <mesh position={[2.06, 0.62, -0.55]}><boxGeometry args={[0.04, 0.15, 0.3]} /><meshBasicMaterial color="#fff6d8" /></mesh>
  </group>
);

/** Double-decker bus, 4.4 m tall, with window rows. Faces +x. */
export const Bus: React.FC<{ position: THREE.Vector3Tuple; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 2.3, 0]}><boxGeometry args={[11, 3.9, 2.5]} /><M c="#d8352a" r={0.5} /></mesh>
    {[1.5, 3.3].map((y) => (
      <mesh key={y} position={[0, y, 0]}><boxGeometry args={[10.4, 0.85, 2.54]} /><M c="#1a2638" m={0.5} r={0.2} /></mesh>
    ))}
    <mesh position={[0, 4.28, 0]}><boxGeometry args={[11, 0.12, 2.5]} /><M c="#f1f1f1" /></mesh>
    {[-3.6, 3.6].map((x) => [-1.15, 1.15].map((z) => (
      <mesh key={`${x}${z}`} position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.3, 14]} /><M c="#111" /></mesh>
    )))}
  </group>
);

/** A pigeon, deliberately unimpressed. headTilt in radians. */
export const Pigeon: React.FC<{ position: THREE.Vector3Tuple; headTilt?: number; rotY?: number }> = ({ position, headTilt = 0, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={0.32}>
    <mesh position={[0, 0.45, 0]} scale={[1.3, 0.85, 0.8]}><sphereGeometry args={[0.4, 12, 10]} /><M c="#8a93a3" /></mesh>
    <group position={[0.42, 0.85, 0]} rotation={[0, 0, headTilt]}>
      <mesh><sphereGeometry args={[0.2, 12, 10]} /><M c="#6f7a8c" /></mesh>
      <mesh position={[0.2, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.05, 0.16, 6]} /><M c="#e9b44c" /></mesh>
      <mesh position={[0.12, 0.05, 0.12]}><sphereGeometry args={[0.035, 6, 6]} /><meshBasicMaterial color="#ff7a3a" /></mesh>
    </group>
    <mesh position={[0.3, 0.62, 0]} scale={[0.6, 0.5, 0.75]}><sphereGeometry args={[0.3, 10, 8]} /><M c="#4f8f7e" m={0.5} r={0.3} /></mesh>
    <mesh position={[-0.55, 0.42, 0]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.5, 0.08, 0.35]} /><M c="#5c6575" /></mesh>
    {[0.12, -0.12].map((z) => <mesh key={z} position={[0.05, 0.1, z]}><cylinderGeometry args={[0.03, 0.03, 0.25, 5]} /><M c="#d9776a" /></mesh>)}
  </group>
);

/** Two-storey house (8 m to ridge). */
export const House: React.FC<{ position: THREE.Vector3Tuple }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 3, 0]}><boxGeometry args={[9, 6, 8]} /><M c="#efe3cf" /></mesh>
    <mesh position={[0, 7, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[6.6, 2.2, 4]} /><M c="#a4473b" /></mesh>
    {[-2.5, 2.5].map((x) => [1.6, 4.4].map((y) => (
      <mesh key={`${x}${y}`} position={[x, y, 4.02]}><boxGeometry args={[1.4, 1.2, 0.05]} /><M c="#2a4b72" e="#ffd9b0" ei={0.2} /></mesh>
    )))}
  </group>
);

/** Qutub Minar, Delhi: 72.5 m, five fluted storeys with balconies, red sandstone then marble. */
export const QutubMinar: React.FC<{ position: THREE.Vector3Tuple }> = ({ position }) => {
  const storeys = [
    { h: 29.5, r0: 7.4, r1: 5.9, c: "#b5553b" },
    { h: 15.5, r0: 5.5, r1: 4.6, c: "#b85a3f" },
    { h: 11.5, r0: 4.3, r1: 3.7, c: "#ba5d41" },
    { h: 8.5, r0: 3.5, r1: 3.1, c: "#e9e1d4" },
    { h: 7.5, r0: 2.9, r1: 2.5, c: "#c9785c" },
  ];
  let y = 0;
  return (
    <group position={position}>
      {storeys.map((s, i) => {
        const y0 = y; y += s.h;
        return (
          <group key={i}>
            <mesh position={[0, y0 + s.h / 2, 0]}><cylinderGeometry args={[s.r1, s.r0, s.h, 24]} /><M c={s.c} r={0.85} /></mesh>
            <mesh position={[0, y0 + s.h - 0.4, 0]}><cylinderGeometry args={[s.r1 + 1.1, s.r1 + 0.4, 0.8, 24]} /><M c="#9c4a33" /></mesh>
          </group>
        );
      })}
      <mesh position={[0, y + 0.5, 0]}><sphereGeometry args={[1.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#d9c9b0" /></mesh>
    </group>
  );
};

/** Eiffel Tower: 330 m. Four tapering lattice legs, two platforms, spire. */
export const EiffelTower: React.FC<{ position: THREE.Vector3Tuple }> = ({ position }) => {
  const col = "#7a5a3c";
  const leg = (sx: number, sz: number) => {
    const base = new THREE.Vector3(sx * 62, 0, sz * 62), top = new THREE.Vector3(sx * 6, 270, sz * 6);
    const mid = base.clone().add(top).multiplyScalar(0.5);
    const len = base.distanceTo(top);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(base).normalize());
    return (
      <mesh key={`${sx}${sz}`} position={mid.toArray()} quaternion={q}>
        <cylinderGeometry args={[3.2, 9, len, 4, 1, true]} /><meshStandardMaterial color={col} roughness={0.8} side={2} flatShading />
      </mesh>
    );
  };
  return (
    <group position={position}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => leg(x, z))}
      {[[57, 60, 6], [115, 38, 5], [276, 9, 4]].map(([y, w, h], i) => (
        <mesh key={i} position={[0, y, 0]}><boxGeometry args={[w, h, w]} /><M c={col} /></mesh>
      ))}
      <mesh position={[0, 160, 0]}><cylinderGeometry args={[7, 20, 120, 4, 1, true]} /><meshStandardMaterial color={col} side={2} flatShading /></mesh>
      <mesh position={[0, 30, 0]} rotation={[0, Math.PI / 4, 0]}><torusGeometry args={[52, 3, 6, 4, Math.PI]} /><meshStandardMaterial color={col} flatShading /></mesh>
      <mesh position={[0, 303, 0]}><cylinderGeometry args={[0.6, 3, 54, 6]} /><M c={col} /></mesh>
    </group>
  );
};

/** Burj Khalifa: 828 m. Stepped, tapering Y-plan setbacks and a long spire. */
export const BurjKhalifa: React.FC<{ position: THREE.Vector3Tuple }> = ({ position }) => {
  const tiers = Array.from({ length: 14 }, (_, i) => ({ h: 44, w: 62 * Math.pow(0.86, i) }));
  let y = 0;
  return (
    <group position={position}>
      {tiers.map((t, i) => {
        const y0 = y; y += t.h;
        return [0, 1, 2].map((k) => (
          <mesh key={`${i}${k}`} position={[0, y0 + t.h / 2, 0]} rotation={[0, (k * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[t.w * 0.42, t.h, t.w]} />
            <M c="#bcd3e6" e="#7fe9ff" ei={0.05} m={0.7} r={0.2} />
          </mesh>
        ));
      })}
      <mesh position={[0, y + (828 - y) / 2, 0]}><cylinderGeometry args={[0.8, 5, 828 - y, 8]} /><M c="#d9e6f0" m={0.8} r={0.2} /></mesh>
    </group>
  );
};

/** Thousands of low-res blocks to fill the view from high up. Deterministic. */
export const FarCity: React.FC<{ radius?: number; count?: number; day?: boolean; avoid?: [number, number, number][] }> = ({ radius = 2600, count = 2600, day = true, avoid = [] }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const a = random(`fc${i}a`) * Math.PI * 2, r = 120 + Math.sqrt(random(`fc${i}r`)) * radius;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 30 || avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) { d.scale.setScalar(0); }
      else {
        const h = 10 + Math.pow(random(`fc${i}h`), 2.2) * 120, w = 14 + random(`fc${i}w`) * 22;
        d.position.set(x, h / 2, z); d.scale.set(w, h, w * (0.7 + random(`fc${i}d`) * 0.6));
      }
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count, radius, d, avoid]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={day ? "#b4c6dd" : "#1b2c52"} roughness={0.9} flatShading />
    </instancedMesh>
  );
};

/** Big ground disc (plaza + land) and a soft daytime sky dome with a vertical gradient. */
export const Ground: React.FC<{ radius?: number; color?: string }> = ({ radius = 20000, color = "#8f9aa8" }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
    <circleGeometry args={[radius, 64]} /><meshStandardMaterial color={color} roughness={1} />
  </mesh>
);

export const SkyDome: React.FC<{ top?: string; horizon?: string; radius?: number }> = ({ top = "#3f8fd8", horizon = "#cfe8f7", radius = 60000 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(radius, 32, 16);
    const c = new THREE.Color(), t = new THREE.Color(top), h = new THREE.Color(horizon);
    const cols: number[] = [];
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const k = Math.max(0, pos.getY(i) / radius); c.copy(h).lerp(t, Math.pow(k, 0.6)); cols.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, [top, horizon, radius]);
  return <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>;
};

/** Plain building block used as a landing platform (top at `h`), optional lit windows. */
export const Block: React.FC<{ position: [number, number, number]; w: number; d: number; h: number; color?: string }> = ({ position, w, d, h, color = "#a9bdd6" }) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={color} roughness={0.75} flatShading /></mesh>
    <mesh position={[0, h + 0.15, 0]}><boxGeometry args={[w + 0.4, 0.3, d + 0.4]} /><meshStandardMaterial color="#8696ab" roughness={0.9} /></mesh>
    {Array.from({ length: Math.max(1, Math.floor(h / 3.2)) }, (_, i) => (
      <mesh key={i} position={[0, 1.8 + i * 3.2, d / 2 + 0.02]}><planeGeometry args={[w * 0.85, 1.1]} /><meshStandardMaterial color="#5f7fa6" metalness={0.5} roughness={0.2} /></mesh>
    ))}
  </group>
);

export const Stool: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.22, 0.22, 0.06, 16]} /><meshStandardMaterial color="#c8873f" roughness={0.6} /></mesh>
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return (
      <mesh key={i} position={[Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15]}><cylinderGeometry args={[0.025, 0.025, 0.4, 6]} /><meshStandardMaterial color="#8a5a2b" /></mesh>
    ); })}
  </group>
);

export const Planter: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.6, 0.9, 1.0]} /><meshStandardMaterial color="#b9b2a5" roughness={0.95} /></mesh>
    <mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.55, 10, 8]} /><meshStandardMaterial color="#5f9a5a" roughness={0.9} flatShading /></mesh>
  </group>
);
