// Art-style sample: the same street shot in three looks (flat / clay / blueprint).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { Actor } from "../three/Actor";
import { Model, topOf } from "../three/Model";
import { SkyDome } from "../three/Props";
import { Tufts } from "../kit/Tufts";
import { ENV, type Look } from "../kit/Style";

export const StyleSample: React.FC<{ look: Look }> = ({ look }) => {
  const e = ENV[look];
  const L = look;
  const grid = look === "blueprint";
  return (
    <AbsoluteFill style={{ background: e.bg }}>
      <ThreeCanvas width={1920} height={1080} shadows>
        <color attach="background" args={[e.bg]} />
        <fog attach="fog" args={[e.fog, 40, 160]} />
        <PerspectiveCamera makeDefault position={[10, 3.2, 13]} fov={46} near={0.1} far={1000} onUpdate={(c) => c.lookAt(-1, 1.6, -3)} />
        <hemisphereLight args={[e.hemiSky, e.hemiGround, e.ambient]} />
        <directionalLight position={[-40, 38, 30]} intensity={e.sun} color={e.sunColor} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-camera-near={1} shadow-camera-far={200} shadow-bias={-0.0004} />
        {look === "flat" && <><SkyDome top="#3f8fe0" horizon="#d9efff" /><mesh position={[-300, 260, -400]}><sphereGeometry args={[18, 24, 16]} /><meshBasicMaterial color="#fffbe8" /></mesh><Tufts /></>}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color={e.ground} roughness={1} /></mesh>
        {grid && <gridHelper args={[600, 300, "#1b4f8f", "#123a70"]} position={[0, 0.02, 0]} />}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -2]}><planeGeometry args={[600, 9]} /><meshStandardMaterial color={look === "blueprint" ? "#081a36" : look === "clay" ? "#a9987f" : "#5b6470"} roughness={1} /></mesh>
        <Model look={L} name="bmw" position={[0, 0, 0]} yaw={Math.PI / 2} />
        <Model look={L} name="bus" position={[-6, 0, -3]} yaw={0.05} />
        <Model look={L} name="pickup" position={[6, 0, -6]} yaw={-0.3} />
        <Model look={L} name="saratoga" position={[5, 0, 2]} yaw={1.0} />
        <Model look={L} name="nyB4" position={[-14, 0, -42]} height={34} />
        <Model look={L} name="nyB2" position={[24, 0, -46]} height={40} />
        <Model look={L} name="asianTower" position={[-34, 0, -52]} height={55} />
        <Model look={L} name="nightA" position={[44, 0, -64]} height={70} />
        <Model look={L} name="pine" position={[11, 0, -9]} /><Model look={L} name="birch" position={[-11, 0, -9]} /><Model look={L} name="coconut" position={[-13, 0, 3]} /><Model look={L} name="leaf" position={[16, 0, -12]} /><Model look={L} name="pine2" position={[-17, 0, -12]} />
        <Model look={L} name="lamp" position={[3, 0, 5]} /><Model look={L} name="bench" position={[-3, 0, 6]} yaw={0.2} /><Model look={L} name="hydrant" position={[7, 0, 4]} /><Model look={L} name="busStop" position={[-12, 0, -0.5]} yaw={Math.PI / 2} />
        <Actor look={L} poses={[{ clip: "idle", t: 1 }]} position={[0, topOf(0, "bmw"), 0]} rotation={[0, -2.2, 0]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
