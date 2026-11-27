// Stand-in runner: stylized mannequin with a procedural run cycle.
// Replaced by a Mixamo character (FBX in public/models/) once downloaded.
import React from "react";

const Limb: React.FC<{ len: number; r: number; rot: number; pos: [number, number, number]; color: string; child?: React.ReactNode }> = ({ len, r, rot, pos, color, child }) => (
  <group position={pos} rotation={[rot, 0, 0]}>
    <mesh position={[0, -len / 2, 0]}>
      <capsuleGeometry args={[r, len - 2 * r, 4, 10]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    {child && <group position={[0, -len, 0]}>{child}</group>}
  </group>
);

/** phase: radians of the run cycle; lean: forward lean in radians. Faces -Z (direction of travel). */
export const Runner: React.FC<{ phase: number; lean: number; position: [number, number, number]; glow?: number }> = ({ phase, lean, position, glow = 0 }) => {
  const s = Math.sin(phase), c = Math.cos(phase);
  const skin = "#ffd2a8", shirt = "#7fe9ff", pants = "#24427a", shoe = "#f7c6ec";
  const bob = Math.abs(s) * 0.08;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, Math.PI, 0]}>
      <group rotation={[lean, 0, 0]} position={[0, 0.95, 0]}>
        {/* torso */}
        <mesh position={[0, 0.38, 0]}><capsuleGeometry args={[0.2, 0.42, 4, 12]} /><meshStandardMaterial color={shirt} emissive={shirt} emissiveIntensity={0.25 + glow} roughness={0.5} /></mesh>
        <mesh position={[0, 0.92, 0]}><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
        {/* arms swing opposite to legs */}
        <Limb pos={[0.27, 0.62, 0]} rot={-s * 0.9} len={0.32} r={0.065} color={shirt}
          child={<Limb pos={[0, 0, 0]} rot={-0.9 - Math.max(0, c) * 0.4} len={0.3} r={0.055} color={skin} />} />
        <Limb pos={[-0.27, 0.62, 0]} rot={s * 0.9} len={0.32} r={0.065} color={shirt}
          child={<Limb pos={[0, 0, 0]} rot={-0.9 - Math.max(0, -c) * 0.4} len={0.3} r={0.055} color={skin} />} />
        {/* legs */}
        <Limb pos={[0.11, 0.0, 0]} rot={s * 0.85} len={0.45} r={0.085} color={pants}
          child={<Limb pos={[0, 0, 0]} rot={Math.max(0, -s) * 1.3 + 0.1} len={0.45} r={0.07} color={pants}
            child={<mesh position={[0, -0.04, 0.08]}><boxGeometry args={[0.12, 0.08, 0.26]} /><meshStandardMaterial color={shoe} emissive={shoe} emissiveIntensity={0.4} /></mesh>} />} />
        <Limb pos={[-0.11, 0.0, 0]} rot={-s * 0.85} len={0.45} r={0.085} color={pants}
          child={<Limb pos={[0, 0, 0]} rot={Math.max(0, s) * 1.3 + 0.1} len={0.45} r={0.07} color={pants}
            child={<mesh position={[0, -0.04, 0.08]}><boxGeometry args={[0.12, 0.08, 0.26]} /><meshStandardMaterial color={shoe} emissive={shoe} emissiveIntensity={0.4} /></mesh>} />} />
      </group>
    </group>
  );
};
