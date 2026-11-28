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
import type { V3 } from "../physics/sim";

export type Layer = { rect: [number, number, number, number]; y: number; color: string }; // x0 x1 z0 z1
export type WorldDef = { layers: Layer[]; groundTop: number; gravity: number; ground: { top: number; radius: number }; Scene: React.FC<{ focus: V3; alt: number }> };

const streetLayers: Layer[] = [
  { rect: [-3000, 3000, -3000, 3000], y: 0, color: "#3f9a3a" },
  { rect: [-4.4, 10.4, -3000, 3000], y: 0.03, color: "#b9b4a8" }, // sidewalks + road in one flat strip
  { rect: [-2.8, 8.8, -3000, 3000], y: 0.05, color: "#5b6470" },
];
const TREES = ["pine2", "leaf", "coconut", "birch", "pine", "birch2"] as const;

const StreetScene: React.FC<{ focus: V3; alt: number }> = ({ focus, alt }) => {
  const a = atmosphere(alt), z0 = Math.round(focus[2] / 60) * 60; // props stream with the player in 60 m steps (deterministic)
  const rows = [-1, 0, 1, 2, 3, 4].map((i) => z0 - i * 60);
  return (
    <>
      <fog attach="fog" args={["#cfe6f6", 60, Math.min(a.fogFar, 700)]} />
      <SkyDome top={a.top} horizon={a.horizon} radius={20000} />
      <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.3]} />
      <SunRig target={[focus[0], 0, focus[2] - 15]} extent={70} />
      <mesh position={[-1500, 1300, -2000 + focus[2]]}><sphereGeometry args={[90, 24, 16]} /><meshBasicMaterial color="#fffbe8" fog={false} /></mesh>
      <Tufts count={500} area={60} avoid={9} />
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0, 0, focus[2]]} rotation={[0, Math.PI / 2, 0]}>
          <FlatSkyline z={sd * 40 + 3} x0={-400} x1={400} seed={`ps${sd}${z0}`} hMin={14} hMax={42} gap={5} />
          <FlatSkyline z={sd * 120 + 3} x0={-500} x1={500} seed={`pq${sd}${z0}`} hMin={30} hMax={110} gap={6} />
        </group>
      ))}
      {rows.map((z, i) => (
        <group key={z}>
          <Model name={TREES[((i + 6) % 6 + Math.abs(z / 60)) % 6 | 0]} position={[-7 - random(`pt${z}`) * 2, 0, z]} yaw={z} tint="#3f8f3a" />
          <Model name="lamp" position={[-3.6, 0, z - 12]} /><Model name="lamp2" position={[9.4, 0, z - 30]} yaw={Math.PI} />
          <Model name={(["bmw", "saratoga", "sports", "pickup", "bus"] as const)[Math.abs(z / 60) % 5 | 0]} position={[random(`pc${z}`) > 0.5 ? 6.2 : 0.2, 0, z - 22]} yaw={Math.PI / 2} />
          <Model name="trashcan" position={[-3.9, 0, z - 4]} tint={["#3f9a3a", "#3b7fd4", "#9aa7b4"][Math.abs(z / 60) % 3 | 0]} />
          <Model name="hydrant" position={[-3.9, 0, z - 40]} />
          <FlatHouse position={[-26, 0, z - 10]} seed={`h${z}`} yaw={0.2} />
        </group>
      ))}
      <Pigeon position={[2.2, 0.05, -12]} headTilt={0.2} rotY={-2.2} />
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
    <hemisphereLight args={["#aab4c8", "#403c38", 0.45]} />
    <SunRig target={[focus[0], 0, focus[2]]} extent={60} offset={[60, 28, 35]} intensity={3.2} color="#fff6e6" />
    <Stars count={1800} radius={30000} size={2.2} seed="moon" />
    <Terrain kind="moon" size={1000} seed={5} pad={60} rocks={50} />
    <FlatEarth position={[-900, 520, -2600]} radius={190} />
  </>
);

export const WORLDS: Record<"street" | "roof" | "moon", WorldDef> = {
  street: { layers: streetLayers, groundTop: 0, gravity: 9.81, ground: { top: 0.05, radius: 20000 }, Scene: StreetScene },
  roof: { layers: [{ rect: [-30, 30, -30, 30], y: 120, color: "#aab4bf" }, { rect: [-26, 26, -26, 26], y: 120.02, color: "#b9c2cc" }, { rect: [-9, 9, -9, 9], y: 120.04, color: "#f4d35e" }, { rect: [-8, 8, -8, 8], y: 120.06, color: "#2b4570" }], groundTop: 120, gravity: 9.81, ground: { top: 120, radius: 30 }, Scene: RoofScene },
  moon: { layers: [{ rect: [-58, 58, -58, 58], y: 0.02, color: "#8f8f8c" }], groundTop: 0.02, gravity: 1.62, ground: { top: 0.02, radius: 58 }, Scene: MoonScene },
};
void THREE; void PAL;
