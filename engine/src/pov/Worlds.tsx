// Ready-made POV worlds in the one flat low-poly style: street, roof, moon. Each = lights + sky + scenery + ground layers
// (craters are cut into the layers by PovGround). `groundTop` is the y of the walkable surface; `sceneDef` gives sensible physics defaults.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { Model } from "../three/Model";
import { Pigeon, SkyDome } from "../three/Props";
import { FlatBuilding, FlatHouse, FlatSkyline } from "../three/FlatBuildings";
import { Terrain } from "../three/Terrain";
import { Stars } from "../three/SpaceKit";
import { SunRig } from "../kit/SunRig";
import { Tufts } from "../kit/Tufts";
import { FlatCity } from "../kit/FlatCity";
import { PAL } from "../three/Flat";
import { atmosphere } from "./rig";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FOG, MumbaiStreetLife, MumbaiStreetStatic, SkyAndClouds, STREET_TILE } from "../worlds/MumbaiStreet";
import type { V3 } from "../physics/sim";

export type Layer = { rect: [number, number, number, number]; y: number; color: string }; // x0 x1 z0 z1
export type WorldDef = { layers: Layer[]; groundTop: number; gravity: number; ground: { top: number; radius: number }; Scene: React.FC<{ focus: V3; alt: number }> };

const streetLayers: Layer[] = [
  { rect: [-3000, 3000, -3000, 3000], y: 0, color: "#3f9a3a" },
  { rect: [-4.4, 10.4, -3000, 3000], y: 0.03, color: "#b9b4a8" }, // sidewalks + road in one flat strip
  { rect: [-2.8, 8.8, -3000, 3000], y: 0.05, color: "#5b6470" },
];
const TREES = ["pine2", "leaf", "coconut", "birch", "pine", "birch2"] as const;

/** Grass cones on the two grass strips only (never on road or sidewalk). Streams with the player in 60 m cells. */
const GrassTufts: React.FC<{ z0: number }> = ({ z0 }) => {
  const mesh = React.useMemo(() => {
    const n = 800, im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.6, 4), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), n);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const left = random(`gl${z0}${i}`) > 0.5, x = left ? -5.4 - random(`gx${z0}${i}`) * 55 : 11.2 + random(`gx${z0}${i}`) * 55, z = z0 + 100 - random(`gz${z0}${i}`) * 420;
      m.makeScale(1, 0.6 + random(`gh${z0}${i}`) * 1.2, 1).setPosition(x, 0.28, z); im.setMatrixAt(i, m);
      im.setColorAt(i, c.set(["#2f8a32", "#46a845", "#6bbd54", "#2a7a30"][i % 4]));
    }
    im.castShadow = true; im.frustumCulled = false; return im;
  }, [z0]);
  return <primitive object={mesh} />;
};
const CARS = ["bmw", "saratoga", "sports", "pickup", "bus"] as const;
const StreetScene: React.FC<{ focus: V3; alt: number }> = ({ focus, alt }) => {
  const a = atmosphere(alt), z0 = Math.round(focus[2] / 60) * 60, zs = Math.round(focus[2] / 30) * 30;
  const rows = Array.from({ length: 11 }, (_, i) => zs + 60 - i * 30); // 30 m rows: 60 m behind, 240 m ahead
  return (
    <>
      <fog attach="fog" args={["#cfe6f6", 60, Math.min(a.fogFar, 700)]} />
      <SkyDome top={a.top} horizon={a.horizon} radius={20000} />
      <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.3]} />
      <SunRig target={[focus[0], 0, focus[2] - 15]} extent={70} />
      <mesh position={[-1500, 1300, -2000 + focus[2]]}><sphereGeometry args={[90, 24, 16]} /><meshBasicMaterial color="#fffbe8" fog={false} /></mesh>
      <GrassTufts z0={z0} />
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0, 0, focus[2]]} rotation={[0, Math.PI / 2, 0]}>
          <FlatSkyline z={sd * 40 + 3} x0={-400} x1={400} seed={`ps${sd}${z0}`} hMin={14} hMax={42} gap={5} />
          <FlatSkyline z={sd * 120 + 3} x0={-500} x1={500} seed={`pq${sd}${z0}`} hMin={30} hMax={110} gap={6} />
        </group>
      ))}
      {rows.map((z) => {
        const k = Math.abs(Math.round(z / 30)), side = k % 2 ? 1 : -1;
        return (
          <group key={z}>
            <Model name={TREES[k % 6]} position={[-9 - (k % 3), 0, z]} yaw={z} tint="#3f8f3a" /><Model name={TREES[(k + 3) % 6]} position={[13 + (k % 3), 0, z - 14]} yaw={z} tint="#3f8f3a" />
            <Model name="lamp" position={[-3.6, 0, z - 8]} /><Model name="lamp2" position={[9.6, 0, z - 22]} yaw={Math.PI} />
            {k % 4 === 0 && <><Model name="busStop" position={[-4.2, 0, z - 14]} yaw={Math.PI / 2} /><Model name="bench" position={[-3.9, 0, z - 20]} yaw={Math.PI / 2} /></>}
            {k % 4 === 2 && <><Model name="busStop" position={[10.0, 0, z - 6]} yaw={-Math.PI / 2} /><Model name="bench" position={[9.9, 0, z - 12]} yaw={-Math.PI / 2} /></>}
            {k % 2 === 0 && <Model name="trashcan" position={[-3.9, 0, z - 2]} tint={["#3f9a3a", "#3b7fd4", "#9aa7b4"][k % 3]} />}
            {k % 3 === 0 && <Model name="hydrant" position={[10, 0, z - 26]} />}
            {k % 3 === 1 && <Model name="mailbox" position={[-3.8, 0, z - 4]} yaw={Math.PI / 2} />}
            {k % 2 === 1 && <Model name="signPost" position={[10, 0, z - 2]} />}
            <Model name={CARS[k % 5]} position={[side > 0 ? 7.6 : -1.9, 0, z - 17]} yaw={Math.PI / 2} tint={["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e", "#9aa7b4"][k % 5]} />
            {k % 3 === 2 && <Model name="sports" position={[side > 0 ? -1.9 : 7.6, 0, z - 6]} yaw={-Math.PI / 2} tint="#f2992e" />}
            <FlatHouse position={[-24, 0, z - 8]} seed={`h${z}`} yaw={0.2} /><FlatHouse position={[26, 0, z - 20]} seed={`g${z}`} yaw={-0.2} />
            {k % 5 === 0 && <Pigeon position={[1.5 + (k % 4), 0.05, z - 5]} headTilt={0.2} rotY={k} />}
          </group>
        );
      })}
    </>
  );
};

/** The detailed street (engine v4.8): video 05's Mumbai street kit, turned so the street runs along -z (the POV run
 *  direction), footpath under the player (x ~ 0), road at x 2..11, rail corridor beyond. Repeats every 540 m around the
 *  player so the world never ends; life (traffic, trains, walkers, crows, dust) runs on video time. */
const DetailedStreetScene: React.FC<{ focus: V3; alt: number }> = ({ focus, alt }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), vt = frame / fps;
  const a = atmosphere(alt);
  const k = Math.round(-focus[2] / STREET_TILE);
  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 40, Math.max(300, Math.min(a.fogFar, 900))]} />
      <SkyAndClouds vt={vt} at={[focus[0], focus[1] + 1.6, focus[2]]} />
      <hemisphereLight args={["#dff1ff", "#b89a74", 1.05]} />
      <ambientLight intensity={0.22} />
      <SunRig target={[focus[0], 0, focus[2] - 10]} extent={45} offset={[-30, 36, 24]} intensity={2.3} color="#fff0d2" />
      <group rotation={[0, Math.PI / 2, 0]}>
        {[k - 1, k, k + 1].map((i) => <group key={i} position={[i * STREET_TILE, 0, 0]}><MumbaiStreetStatic /></group>)}
        <group position={[k * STREET_TILE, 0, 0]}><MumbaiStreetLife vt={vt} /></group>
      </group>
    </>
  );
};

const RoofScene: React.FC<{ focus: V3; alt: number }> = ({ focus }) => {
  const a = atmosphere(Math.max(0, focus[1] - 120));
  return (
    <>
      <fog attach="fog" args={["#cfe6f6", 150, 6000]} />
      <SkyDome top={a.top} horizon={a.horizon} radius={30000} />
      <hemisphereLight args={["#bfe0ff", "#7a8a9a", 1.3]} />
      <SunRig target={[focus[0], 120, focus[2]]} extent={60} offset={[-40, 42, 28]} />
      <mesh position={[-2500, 1800, -3500]}><sphereGeometry args={[130, 24, 16]} /><meshBasicMaterial color="#fffbe8" fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow><planeGeometry args={[30000, 30000]} /><meshStandardMaterial color="#6f8f6a" roughness={1} /></mesh>
      <FlatCity count={900} rInner={50} rOuter={2400} hMax={95} seed="roof" avoid={[[0, 0, 60]]} />
      {/* roof furniture: parapet, AC boxes, stair hut, antenna */}
      {[[-30, 0, 0.6, 60], [30, 0, 0.6, 60]].map(([x], i) => <mesh key={i} position={[x, 120.6, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 1.2, 60]} /><meshStandardMaterial color="#9aa7b4" flatShading /></mesh>)}
      {[[0, -30, 60, 0.8], [0, 30, 60, 0.8]].map(([, z, w], i) => <mesh key={i} position={[0, 120.6, z]} castShadow receiveShadow><boxGeometry args={[w, 1.2, 0.8]} /><meshStandardMaterial color="#9aa7b4" flatShading /></mesh>)}
      {[[-18, -12], [18, 14], [-20, 18]].map(([x, z], i) => <mesh key={i} position={[x, 121.2, z]} castShadow receiveShadow><boxGeometry args={[4 + i, 2.4, 3]} /><meshStandardMaterial color={["#e0483f", "#9aa7b4", "#f4d35e"][i]} flatShading /></mesh>)}
      <mesh position={[22, 123, -20]} castShadow><boxGeometry args={[7, 6, 7]} /><meshStandardMaterial color="#c0c8d0" flatShading /></mesh>
      <mesh position={[-24, 133, -22]} castShadow><cylinderGeometry args={[0.15, 0.3, 26, 6]} /><meshStandardMaterial color="#e0483f" flatShading /></mesh>
      {([["waterTank", -14, 120, -18], ["waterTank", 16, 120, 16], ["vent", 8, 120, -6], ["vent", -6, 120, 12], ["vent", 20, 120, -14], ["solar", -20, 120, 4], ["solar", -20, 120, 9], ["solar", -20, 120, 14], ["solar", 14, 120, 24]] as const).map(([n, x, y, z], i) => <Model key={i} name={n} position={[x, y + 0.04, z]} yaw={i * 0.7} />)}
      <Model name="bench" position={[-10, 120.04, 22]} yaw={0.4} /><Model name="trashcan" position={[-12, 120.04, 22]} tint="#3b7fd4" /><Model name="lamp" position={[26, 120.04, 26]} /><Model name="lamp2" position={[-26, 120.04, -26]} />
      <FlatBuilding position={[70, -0.5, -40]} w={30} d={30} h={150} seed="nb1" wall={3} antenna />
      <FlatBuilding position={[-80, -0.5, 30]} w={34} d={34} h={170} seed="nb2" wall={4} antenna />
    </>
  );
};

/** Flat low-poly Earth: faceted blue ball, green continent chunks, white cloud blobs (no textures, matches the world style). */
const FlatEarth: React.FC<{ position: V3; radius: number }> = ({ position, radius }) => (
  <group position={position}>
    <mesh><icosahedronGeometry args={[radius, 2]} /><meshStandardMaterial color="#3b7fd4" flatShading roughness={1} emissive="#1a3c70" emissiveIntensity={0.35} /></mesh>
    {Array.from({ length: 9 }, (_, i) => { const a = random(`ea${i}`) * 6.28, b = (random(`eb${i}`) - 0.5) * 2.4, d = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); return (
      <mesh key={i} position={d.clone().multiplyScalar(radius * 0.97)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)} scale={[1, 0.4, 1]}><icosahedronGeometry args={[radius * (0.18 + random(`ec${i}`) * 0.2), 0]} /><meshStandardMaterial color={i % 3 ? "#58b04a" : "#c9a45a"} flatShading roughness={1} emissive="#1d3a18" emissiveIntensity={0.3} /></mesh>); })}
    {Array.from({ length: 8 }, (_, i) => { const a = random(`ka${i}`) * 6.28, b = (random(`kb${i}`) - 0.5) * 2.6, d = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); return (
      <mesh key={i} position={d.clone().multiplyScalar(radius * 1.03)} scale={[1.4, 0.35, 0.9]}><icosahedronGeometry args={[radius * 0.12, 0]} /><meshStandardMaterial color="#ffffff" flatShading roughness={1} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>); })}
  </group>
);

const MoonScene: React.FC<{ focus: V3; alt: number }> = ({ focus }) => (
  <>
    <color attach="background" args={["#000000"]} />
    <hemisphereLight args={["#aab4c8", "#403c38", 0.5]} />
    <SunRig target={[focus[0], 0, focus[2]]} extent={60} offset={[60, 28, 35]} intensity={3.2} color="#fff6e6" />
    <Stars count={1800} radius={30000} size={2.2} seed="moon" />
    <Terrain kind="moon" size={1000} seed={5} pad={60} rocks={70} />
    <FlatEarth position={[-900, 520, -2600]} radius={190} />
    <Model name="lander" position={[16, 0.02, -26]} yaw={0.6} /><Model name="rover" position={[-14, 0.02, -34]} yaw={-0.5} /><Model name="flag" position={[8, 0.02, -14]} />
    {Array.from({ length: 34 }, (_, i) => { const a = random(`mr${i}`) * 6.283, r = 7 + random(`md${i}`) * 48; return <Model key={i} name={(["rockA", "rockB", "rockC", "rockD", "rockE"] as const)[i % 5]} height={0.5 + random(`ms${i}`) ** 2 * 3} position={[Math.cos(a) * r, 0.02, -Math.abs(Math.sin(a)) * r - 4]} yaw={i} tint="#8a8a88" />; })}
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-30 + i * 7 + random(`mc${i}`) * 4, 0.04, -20 - random(`mq${i}`) * 25]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.2 + random(`mk${i}`) * 2, 2.4 + random(`mk${i}`) * 3, 10]} /><meshStandardMaterial color="#5f5e5b" flatShading side={2} /></mesh>)}
  </>
);

export const WORLDS: Record<"street" | "plainStreet" | "roof" | "moon", WorldDef> = {
  // street = the detailed Mumbai street (default since engine v4.8). The flat layer sits under its own ground meshes,
  // only there so craters still have a surface to cut into.
  street: { layers: [{ rect: [-3000, 3000, -3000, 3000], y: -0.24, color: "#a49883" }], groundTop: 0, gravity: 9.81, ground: { top: 0, radius: 20000 }, Scene: DetailedStreetScene },
  plainStreet: { layers: streetLayers, groundTop: 0, gravity: 9.81, ground: { top: 0.05, radius: 20000 }, Scene: StreetScene }, // old engine-v3 street, kept for old samples
  roof: { layers: [{ rect: [-30, 30, -30, 30], y: 120, color: "#aab4bf" }, { rect: [-26, 26, -26, 26], y: 120.02, color: "#b9c2cc" }, { rect: [-9, 9, -9, 9], y: 120.04, color: "#f4d35e" }, { rect: [-8, 8, -8, 8], y: 120.06, color: "#2b4570" }], groundTop: 120, gravity: 9.81, ground: { top: 120, radius: 30 }, Scene: RoofScene },
  moon: { layers: [{ rect: [-58, 58, -58, 58], y: 0.02, color: "#8f8f8c" }], groundTop: 0.02, gravity: 1.62, ground: { top: 0.02, radius: 58 }, Scene: MoonScene },
};
void THREE; void PAL;
