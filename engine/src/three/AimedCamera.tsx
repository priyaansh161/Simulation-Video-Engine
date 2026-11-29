import React, { useLayoutEffect, useRef } from "react";
import { PerspectiveCamera } from "@react-three/drei";

type V3 = [number, number, number];
/**
 * PerspectiveCamera that re-applies position + lookAt + roll on EVERY render.
 * (drei's `onUpdate` only fires when props change, so with parallel render tabs the aim was stale and
 * motion hitched every Nth frame. Use this instead of PerspectiveCamera + onUpdate lookAt.)
 */
export const AimedCamera: React.FC<React.ComponentProps<typeof PerspectiveCamera> & { look: V3 | number[]; roll?: number }> = ({ look, roll = 0, position, ...rest }) => {
  const ref = useRef<any>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    if (position) c.position.set(...(position as V3));
    c.up.set(0, 1, 0);
    c.lookAt(look[0], look[1], look[2]);
    if (roll) c.rotateZ(roll);
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
  });
  return <PerspectiveCamera ref={ref} position={position} {...rest} />;
};
