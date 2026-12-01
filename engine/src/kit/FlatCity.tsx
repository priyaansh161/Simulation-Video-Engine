// Cheap flat-look city: instanced palette buildings with flat 3D windows, roofs, parapets,
// rooftop penthouses/antennas, and pitched suburban roofs — zero textures, pure flat-shaded primitives.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

const WALL_PAL = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8"];
const PITCH_ROOF_PAL = ["#b84a39", "#4d5b73", "#7d4f38", "#c2633e", "#3d5a58"];
const PARAPET_PAL = ["#dce3ea", "#cfd8e0", "#e6ebf0"];
const ROOF_PAD_PAL = ["#6c7684", "#7b8591", "#5e6875"];
const PENTHOUSE_PAL = ["#b8c2cc", "#9aa7b4", "#c9d2da"];

type BuildingSpec = {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  dist: number;
  pitched: boolean;
  seedIdx: number;
};

export const FlatCity: React.FC<{
  count?: number;
  rInner?: number;
  rOuter?: number;
  hMax?: number;
  seed?: string;
  avoid?: [number, number, number][];
}> = ({ count = 1400, rInner = 60, rOuter = 3000, hMax = 90, seed = "fc", avoid = [] }) => {
  // Stable value-keyed dependency so inline `avoid={[...]}` literals never rebuild GPU InstancedMeshes per frame!
  const avoidKey = JSON.stringify(avoid);
  const meshes = useMemo(() => {
    const specs: BuildingSpec[] = [];
    for (let i = 0; i < count * 2 && specs.length < count; i++) {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const dist = rInner + random(`${seed}d${i}`) ** 0.8 * (rOuter - rInner);
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * dist;
      if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
      const w = 10 + random(`${seed}w${i}`) * 26;
      const d = 10 + random(`${seed}e${i}`) * 26;
      const h = 6 + random(`${seed}h${i}`) ** 2.2 * hMax * (1.2 - dist / rOuter);
      const pitched = h < 13.5 && random(`${seed}pr${i}`) > 0.35;
      specs.push({ x, z, w, d, h, dist, pitched, seedIdx: i });
    }

    const n = specs.length;
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const roofConeGeo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
    roofConeGeo.rotateY(Math.PI / 4);

    const stdMat = () => new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 });
    const winMat = new THREE.MeshStandardMaterial({
      flatShading: true,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const bodies = new THREE.InstancedMesh(boxGeo, stdMat(), Math.max(1, n));
    const flatCount = specs.filter((b) => !b.pitched).length;
    const pitchCount = n - flatCount;
    // Flat roofs: parapet rim + darker inner roof deck + optional penthouse + optional antenna (max 4 per flat building)
    const roofBoxes = new THREE.InstancedMesh(boxGeo, stdMat(), Math.max(1, flatCount * 4));
    const pitchedRoofs = new THREE.InstancedMesh(roofConeGeo, stdMat(), Math.max(1, pitchCount));

    // Pre-collect window transforms so we size the InstancedMesh tightly
    const winPos: number[] = [];
    const winScale: number[] = [];
    const winLit: number[] = [];

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    let rbIdx = 0;
    let prIdx = 0;

    for (let idx = 0; idx < n; idx++) {
      const b = specs[idx];
      const i = b.seedIdx;

      // 1. Building body
      m.compose(pos.set(b.x, b.h / 2, b.z), q, scl.set(b.w, b.h, b.d));
      bodies.setMatrixAt(idx, m);
      bodies.setColorAt(
        idx,
        col
          .set(WALL_PAL[Math.floor(random(`${seed}c${i}`) * WALL_PAL.length)])
          .offsetHSL(0, 0, (random(`${seed}l${i}`) - 0.5) * 0.12),
      );

      // 2. Roofs (pitched suburban vs. flat parapet + gravel pad + mechanical hut + antenna)
      if (b.pitched) {
        const roofH = 2.6 + random(`${seed}rh${i}`) * 2.4;
        m.compose(pos.set(b.x, b.h + roofH / 2 - 0.05, b.z), q, scl.set(b.w + 1.0, roofH, b.d + 1.0));
        pitchedRoofs.setMatrixAt(prIdx, m);
        pitchedRoofs.setColorAt(
          prIdx,
          col
            .set(PITCH_ROOF_PAL[Math.floor(random(`${seed}pc${i}`) * PITCH_ROOF_PAL.length)])
            .offsetHSL(0, 0, (random(`${seed}pl${i}`) - 0.5) * 0.08),
        );
        prIdx++;
      } else {
        // Parapet rim overhang
        const rimH = 0.55;
        m.compose(pos.set(b.x, b.h + rimH / 2, b.z), q, scl.set(b.w + 0.85, rimH, b.d + 0.85));
        roofBoxes.setMatrixAt(rbIdx, m);
        roofBoxes.setColorAt(rbIdx, col.set(PARAPET_PAL[i % PARAPET_PAL.length]));
        rbIdx++;

        // Inner roof membrane pad (adds visual contrast from aerial/bird's-eye angles)
        const padW = Math.max(2, b.w - 1.4);
        const padD = Math.max(2, b.d - 1.4);
        m.compose(pos.set(b.x, b.h + rimH + 0.12, b.z), q, scl.set(padW, 0.24, padD));
        roofBoxes.setMatrixAt(rbIdx, m);
        roofBoxes.setColorAt(rbIdx, col.set(ROOF_PAD_PAL[i % ROOF_PAD_PAL.length]));
        rbIdx++;

        // Rooftop penthouse / AC box on mid & tall towers
        if (b.h > 19 && random(`${seed}ph${i}`) > 0.28) {
          const pw = Math.min(b.w * 0.42, 3.2 + random(`${seed}pw${i}`) * 4.2);
          const pd = Math.min(b.d * 0.42, 3.0 + random(`${seed}pd${i}`) * 3.8);
          const ph = 1.8 + random(`${seed}pht${i}`) * 2.4;
          const ox = (random(`${seed}px${i}`) - 0.5) * (b.w - pw - 2.4);
          const oz = (random(`${seed}pz${i}`) - 0.5) * (b.d - pd - 2.4);
          m.compose(pos.set(b.x + ox, b.h + rimH + 0.2 + ph / 2, b.z + oz), q, scl.set(pw, ph, pd));
          roofBoxes.setMatrixAt(rbIdx, m);
          roofBoxes.setColorAt(rbIdx, col.set(PENTHOUSE_PAL[i % PENTHOUSE_PAL.length]));
          rbIdx++;

          // Tall spire / antenna on skyscrapers
          if (b.h > 42 && random(`${seed}an${i}`) > 0.4) {
            const antH = 4.5 + random(`${seed}ah${i}`) * 7.5;
            m.compose(pos.set(b.x + ox, b.h + rimH + 0.2 + ph + antH / 2, b.z + oz), q, scl.set(0.45, antH, 0.45));
            roofBoxes.setMatrixAt(rbIdx, m);
            roofBoxes.setColorAt(rbIdx, col.set(random(`${seed}ac${i}`) > 0.65 ? "#c95040" : "#cfd6de"));
            rbIdx++;
          }
        }
      }

      // 3. Flat 3D windows (through-box technique: 1 instance covers opposite facades simultaneously)
      const near = b.dist < 520;
      const floorStep = near ? 4.4 : 6.4;
      const rows = Math.max(1, Math.min(near ? 28 : 16, Math.floor((b.h - 2.2) / floorStep)));
      const pad = near ? 0.28 : 0.42; // safe protrusion against far-plane z-fighting
      const winH = near ? 1.85 : 2.35;

      if (near) {
        const colsX = Math.max(2, Math.min(4, Math.floor(b.w / 5.4)));
        const colsZ = Math.max(2, Math.min(4, Math.floor(b.d / 5.4)));
        const stepX = (b.w - 2.2) / colsX;
        const stepZ = (b.d - 2.2) / colsZ;
        const wPaneX = Math.max(1.2, stepX * 0.56);
        const wPaneZ = Math.max(1.2, stepZ * 0.56);

        for (let r = 0; r < rows; r++) {
          const wy = 2.6 + r * floorStep;
          if (wy + winH * 0.6 > b.h - 0.6) break;

          // Front & Back (+z / -z) discrete panes
          for (let c = 0; c < colsX; c++) {
            const ux = -(b.w - 2.2) / 2 + stepX * (c + 0.5);
            winPos.push(b.x + ux, wy, b.z);
            winScale.push(wPaneX, winH, b.d + pad);
            winLit.push(random(`${seed}wz${i}_${r}_${c}`) > 0.72 ? 1 : 0);
          }

          // Left & Right (+x / -x) discrete panes
          for (let c = 0; c < colsZ; c++) {
            const uz = -(b.d - 2.2) / 2 + stepZ * (c + 0.5);
            winPos.push(b.x, wy, b.z + uz);
            winScale.push(b.w + pad, winH, wPaneZ);
            winLit.push(random(`${seed}wx${i}_${r}_${c}`) > 0.72 ? 1 : 0);
          }
        }
      } else {
        // Distant horizon skyline: crisp horizontal glass bands (1 instance wraps all 4 sides)
        for (let r = 0; r < rows; r++) {
          const wy = 3.2 + r * floorStep;
          if (wy + winH * 0.6 > b.h - 0.8) break;
          winPos.push(b.x, wy, b.z);
          winScale.push(b.w + pad, winH, b.d + pad);
          winLit.push(random(`${seed}wb${i}_${r}`) > 0.78 ? 1 : 0);
        }
      }
    }

    bodies.count = n;
    bodies.receiveShadow = true;
    bodies.frustumCulled = false;

    roofBoxes.count = rbIdx;
    roofBoxes.frustumCulled = false;

    pitchedRoofs.count = prIdx;
    pitchedRoofs.frustumCulled = false;

    const winCount = winLit.length;
    const windows = new THREE.InstancedMesh(boxGeo, winMat, Math.max(1, winCount));
    const colUnlitA = new THREE.Color("#3a5f8a");
    const colUnlitB = new THREE.Color("#4d7aa8");
    const colLit = new THREE.Color("#ffe9a6");

    for (let k = 0; k < winCount; k++) {
      const p3 = k * 3;
      m.compose(
        pos.set(winPos[p3], winPos[p3 + 1], winPos[p3 + 2]),
        q,
        scl.set(winScale[p3], winScale[p3 + 1], winScale[p3 + 2]),
      );
      windows.setMatrixAt(k, m);
      windows.setColorAt(k, winLit[k] ? colLit : k % 2 === 0 ? colUnlitA : colUnlitB);
    }
    windows.count = winCount;
    windows.frustumCulled = false;

    return { bodies, roofBoxes, pitchedRoofs, windows, boxGeo, roofConeGeo, winMat };
  }, [count, rInner, rOuter, hMax, seed, avoidKey]);

  useEffect(() => {
    return () => {
      meshes.boxGeo.dispose();
      meshes.roofConeGeo.dispose();
      meshes.winMat.dispose();
      (meshes.bodies.material as THREE.Material).dispose();
      (meshes.roofBoxes.material as THREE.Material).dispose();
      (meshes.pitchedRoofs.material as THREE.Material).dispose();
      meshes.bodies.dispose();
      meshes.roofBoxes.dispose();
      meshes.pitchedRoofs.dispose();
      meshes.windows.dispose();
    };
  }, [meshes]);

  return (
    <group>
      <primitive object={meshes.bodies} />
      <primitive object={meshes.roofBoxes} />
      <primitive object={meshes.pitchedRoofs} />
      <primitive object={meshes.windows} />
    </group>
  );
};
