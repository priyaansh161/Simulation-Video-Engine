// UNIT STACK (engine v4.7, idea from brand/INSPIRATION_LEMO_OPUSCAR.md): show a big number as real, countable blocks.
// One block = one stated unit ("1 block = 10 GW"; say the rule once on screen). Blocks fill a footprint grid layer by
// layer, and every 10th LAYER takes the marker colour, so the stack is its own ruler. Blocks drop in one after another
// with a small bounce as `shown` rises, so growth reads as assembly, not as a bar stretching.
//   <UnitStack shown={count(t)} total={240} cols={4} rows={3} unit={[0.9, 0.3, 0.9]} position={[0, 0, -6]} />
// Flat look rules: boxes only, flatMat colours, every block casts and receives shadows. Deterministic.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "./Flat";

type V3 = [number, number, number];
const dummy = new THREE.Object3D();
const col = new THREE.Color();

export const UnitStack: React.FC<{
  shown: number;      // how many blocks are placed (fractional = the next block is mid-drop)
  total: number;      // blocks allocated (the final count)
  cols?: number; rows?: number; // footprint grid (blocks per layer = cols * rows)
  unit?: V3;          // one block's size
  gap?: number;       // space between blocks
  color?: string; markerColor?: string; // markerColor = every 10th layer
  drop?: number;      // drop height for a landing block
  position?: V3; rotationY?: number;
}> = ({ shown, total, cols = 1, rows = 1, unit = [1, 0.25, 1], gap = 0.04, color = PAL.blue, markerColor = PAL.yellow, drop = 1.2, position = [0, 0, 0], rotationY = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(unit[0], unit[1], unit[2]), [unit[0], unit[1], unit[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const per = cols * rows;
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const sx = unit[0] + gap, sy = unit[1] + gap * 0.5, sz = unit[2] + gap;
    let n = 0;
    for (let i = 0; i < total; i++) {
      const k = shown - i; // 0..1 = this block is landing
      if (k <= 0) break;
      const layer = Math.floor(i / per), j = i % per, cx = j % cols, cz = Math.floor(j / cols);
      const e = Math.min(1, k * 1.6);
      const fall = e < 1 ? (1 - e) * (1 - e) * drop : 0;                  // eased drop
      const bounce = k > 0.62 && k < 1 ? Math.sin(((k - 0.62) / 0.38) * Math.PI) * unit[1] * 0.18 : 0; // small hop on landing
      dummy.position.set((cx - (cols - 1) / 2) * sx, layer * sy + unit[1] / 2 + fall + bounce, (cz - (rows - 1) / 2) * sz);
      dummy.updateMatrix();
      m.setMatrixAt(n, dummy.matrix);
      m.setColorAt(n, col.set(layer % 10 === 9 ? markerColor : color));
      n++;
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <instancedMesh ref={ref} args={[geo, flatMat("#ffffff"), Math.max(1, total)]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};

/** Height of a finished stack (top of the last layer), for placing a label or the camera. */
export const stackHeight = (count: number, cols = 1, rows = 1, unitH = 0.25, gap = 0.04) =>
  Math.ceil(count / (cols * rows)) * (unitH + gap * 0.5);
