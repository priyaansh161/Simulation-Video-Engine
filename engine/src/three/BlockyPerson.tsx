// BLOCKY PERSON (engine v5): full connected Minecraft-style body for side characters (chai-wallah, commuters...).
// Flat boxes only (Flat.tsx rule) + crisp pixel textures for cloth. Origin = between the feet, faces +z. Natural height ~1.7 m.
// Pose is plain numbers so the same forward kinematics (`handWorld`) can place props / other bodies in the hand.
// Low-poly is not low-effort: watches, kada, buttons, collars, pockets, bags, chappals, bindi, checked towels.
import React from "react";
import * as THREE from "three";
import { flatMat, PAL } from "./Flat";
import { checkTex, texMat } from "./PixelTex";

type V3 = [number, number, number];
export type PersonLook = {
  skin: string; top: string; sleeve?: string; bottom: string; shoe?: string; hair?: string; moustache?: boolean; towel?: string; saree?: string;
  watch?: string; kada?: boolean; buttons?: boolean; collar?: string; pocket?: string; bag?: string; bindi?: boolean; chappal?: boolean;
  checkTowel?: [string, string, string]; specs?: boolean; longHair?: boolean; cap?: string; beard?: boolean; bangles?: string; dupatta?: string;
};
export type ArmPose = { pitch: number; yaw?: number; roll?: number };   // pitch > 0 raises the arm forward (rad)
export type PersonPose = { lean?: number; turn?: number; headPitch?: number; headYaw?: number; lArm?: ArmPose; rArm?: ArmPose; step?: number };

export const HIP_Y = 0.8, SHOULDER: V3 = [0.25, 0.58, 0], ARM_LEN = 0.66;

/** World position of a hand (palm centre) for a person at `pos` with body yaw `yaw`. Same maths as the render. */
export function handWorld(pos: V3, yaw: number, pose: PersonPose, side: "l" | "r"): V3 {
  const arm = (side === "l" ? pose.lArm : pose.rArm) ?? { pitch: 0 };
  const sx = side === "l" ? -SHOULDER[0] : SHOULDER[0];
  const m = new THREE.Matrix4().makeTranslation(pos[0], pos[1], pos[2])
    .multiply(new THREE.Matrix4().makeRotationY(yaw))
    .multiply(new THREE.Matrix4().makeTranslation(0, HIP_Y, 0))
    .multiply(new THREE.Matrix4().makeRotationY(pose.turn ?? 0))
    .multiply(new THREE.Matrix4().makeRotationX(pose.lean ?? 0))
    .multiply(new THREE.Matrix4().makeTranslation(sx, SHOULDER[1], 0))
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-arm.pitch, arm.yaw ?? 0, arm.roll ?? 0, "YXZ")));
  const p = new THREE.Vector3(0, -ARM_LEN, 0).applyMatrix4(m);
  return [p.x, p.y, p.z];
}

const B: React.FC<{ p: V3; s: V3; c: string; r?: V3; m?: THREE.Material }> = ({ p, s, c, r, m }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow material={m ?? flatMat(c)}><boxGeometry args={s} /></mesh>
);
const shade = (c: string, k: number) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;

const Arm: React.FC<{ side: 1 | -1; a: ArmPose; look: PersonLook; hold?: React.ReactNode }> = ({ side, a, look, hold }) => (
  <group position={[side * SHOULDER[0], SHOULDER[1], 0]} rotation={new THREE.Euler(-a.pitch, a.yaw ?? 0, a.roll ?? 0, "YXZ")}>
    <B p={[0, -0.12, 0]} s={[0.15, 0.26, 0.16]} c={look.sleeve ?? look.top} />
    <B p={[0, -0.255, 0]} s={[0.155, 0.025, 0.165]} c={shade(look.sleeve ?? look.top, 0.82)} />
    <B p={[0, -0.42, 0]} s={[0.13, 0.36, 0.13]} c={look.skin} />
    {/* watch on the left wrist (strap + face + glint), kada / bangles on the right */}
    {side === -1 && look.watch && <>
      <B p={[0, -0.545, 0]} s={[0.142, 0.035, 0.142]} c={look.watch} />
      <B p={[0, -0.545, 0.072]} s={[0.07, 0.05, 0.012]} c="#e8edf2" />
      <B p={[0.012, -0.54, 0.079]} s={[0.022, 0.012, 0.004]} c={PAL.black} />
    </>}
    {side === 1 && look.kada && <B p={[0, -0.545, 0]} s={[0.145, 0.025, 0.145]} c="#c9ced4" />}
    {look.bangles && [0, 1, 2].map((k) => <B key={k} p={[0, -0.53 - k * 0.022, 0]} s={[0.146, 0.014, 0.146]} c={k % 2 ? "#f4d35e" : look.bangles!} />)}
    <B p={[0, -ARM_LEN + 0.03, 0]} s={[0.13, 0.11, 0.15]} c={look.skin} />
    <B p={[0, -ARM_LEN + 0.0, 0.055]} s={[0.05, 0.06, 0.05]} c={shade(look.skin, 0.9)} />
    {hold && <group position={[0, -ARM_LEN, 0]}>{hold}</group>}
  </group>
);

export const BlockyPerson: React.FC<{ position: V3; yaw?: number; look: PersonLook; pose?: PersonPose; holdL?: React.ReactNode; holdR?: React.ReactNode }> = ({ position, yaw = 0, look, pose = {}, holdL, holdR }) => {
  const st = pose.step ?? 0;
  const towelMat = look.checkTowel ? texMat(checkTex(...look.checkTowel), `towel${look.checkTowel.join()}`) : undefined;
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* legs (or saree skirt), connected to the torso at the hip */}
      {look.saree ? (
        <>
          <B p={[0, HIP_Y / 2 + 0.03, 0]} s={[0.42, HIP_Y - 0.02, 0.3]} c={look.saree} />
          <B p={[0, 0.09, 0]} s={[0.43, 0.05, 0.31]} c={shade(look.saree, 0.7)} />
          {[-1, 1].map((s) => <B key={s} p={[s * 0.1, 0.02, 0.08]} s={[0.12, 0.04, 0.2]} c={look.shoe ?? "#7a4a2a"} />)}
        </>
      ) : (
        [-1, 1].map((s) => (
          <group key={s} position={[s * 0.11, HIP_Y, 0]} rotation={[s * st, 0, 0]}>
            <B p={[0, -0.37, 0]} s={[0.18, 0.74, 0.19]} c={look.bottom} />
            <B p={[0, -0.66, 0]} s={[0.185, 0.03, 0.195]} c={shade(look.bottom, 0.8)} />
            {look.chappal ? <>
              <B p={[0, -0.785, 0.04]} s={[0.17, 0.03, 0.27]} c={look.shoe ?? "#6b3f22"} />
              <B p={[0, -0.755, 0.06]} s={[0.15, 0.03, 0.06]} c={look.skin} />
              <B p={[0, -0.75, 0.04]} s={[0.172, 0.012, 0.03]} c={PAL.black} />
            </> : <>
              <B p={[0, -0.76, 0.04]} s={[0.19, 0.08, 0.28]} c={look.shoe ?? PAL.dark} />
              <B p={[0, -0.795, 0.04]} s={[0.195, 0.015, 0.285]} c="#efe9dc" />
            </>}
          </group>
        ))
      )}
      <group position={[0, HIP_Y, 0]} rotation={[0, pose.turn ?? 0, 0]}>
        <group rotation={[pose.lean ?? 0, 0, 0]}>
          <B p={[0, 0.31, 0]} s={[0.44, 0.64, 0.24]} c={look.top} />
          {/* belt line, collar, button strip, pocket */}
          {!look.saree && <B p={[0, 0.02, 0]} s={[0.445, 0.04, 0.245]} c={shade(look.bottom, 0.6)} />}
          {look.collar && <>
            <B p={[-0.07, 0.6, 0.118]} s={[0.12, 0.05, 0.012]} c={look.collar} r={[0, 0, 0.35]} />
            <B p={[0.07, 0.6, 0.118]} s={[0.12, 0.05, 0.012]} c={look.collar} r={[0, 0, -0.35]} />
          </>}
          {look.buttons && [0.5, 0.38, 0.26, 0.14].map((y) => <B key={y} p={[0, y, 0.123]} s={[0.022, 0.022, 0.008]} c={shade(look.top, 0.55)} />)}
          {look.pocket && <B p={[-0.11, 0.44, 0.122]} s={[0.1, 0.1, 0.008]} c={look.pocket} />}
          {look.pocket && <B p={[-0.13, 0.5, 0.127]} s={[0.012, 0.05, 0.008]} c="#2b4570" />}
          {look.saree && <B p={[0.08, 0.32, 0.125]} s={[0.16, 0.6, 0.02]} c={look.saree} r={[0, 0, -0.35]} />}
          {look.dupatta && <B p={[0.0, 0.42, 0.125]} s={[0.46, 0.08, 0.02]} c={look.dupatta} r={[0, 0, 0.5]} />}
          {(look.towel || towelMat) && <B p={[-0.17, 0.62, 0]} s={[0.12, 0.06, 0.28]} c={look.towel ?? PAL.red} m={towelMat} />}
          {(look.towel || towelMat) && <B p={[-0.17, 0.48, 0.13]} s={[0.11, 0.26, 0.02]} c={look.towel ?? PAL.red} m={towelMat} />}
          {look.bag && <>
            <B p={[0, 0.33, -0.18]} s={[0.36, 0.44, 0.12]} c={look.bag} />
            <B p={[0, 0.2, -0.245]} s={[0.26, 0.14, 0.02]} c={shade(look.bag, 0.75)} />
            {[-1, 1].map((s) => <B key={s} p={[s * 0.13, 0.45, 0.0]} s={[0.04, 0.3, 0.255]} c={shade(look.bag!, 0.6)} />)}
          </>}
          {/* head */}
          <group position={[0, 0.78, 0]} rotation={[pose.headPitch ?? 0, pose.headYaw ?? 0, 0]}>
            <B p={[0, 0, 0]} s={[0.26, 0.28, 0.26]} c={look.skin} />
            <B p={[0, -0.155, 0]} s={[0.12, 0.04, 0.12]} c={look.skin} />
            <B p={[0, 0.13, -0.02]} s={[0.28, 0.06, 0.28]} c={look.hair ?? PAL.black} />
            <B p={[0, 0.05, -0.12]} s={[0.28, 0.16, 0.05]} c={look.hair ?? PAL.black} />
            {look.longHair && <B p={[0, -0.12, -0.13]} s={[0.22, 0.3, 0.05]} c={look.hair ?? PAL.black} />}
            {[-1, 1].map((s) => <B key={s} p={[s * 0.06, 0.03, 0.131]} s={[0.04, 0.04, 0.01]} c={PAL.black} />)}
            {[-1, 1].map((s) => <B key={`w${s}`} p={[s * 0.06 + s * 0.012, 0.032, 0.1325]} s={[0.014, 0.014, 0.008]} c="#ffffff" />)}
            {[-1, 1].map((s) => <B key={`b${s}`} p={[s * 0.06, 0.075, 0.131]} s={[0.06, 0.014, 0.01]} c={look.hair ?? PAL.black} />)}
            {[-1, 1].map((s) => <B key={`e${s}`} p={[s * 0.135, 0.0, 0]} s={[0.02, 0.07, 0.05]} c={shade(look.skin, 0.9)} />)}
            <B p={[0, -0.01, 0.135]} s={[0.035, 0.05, 0.02]} c={shade(look.skin, 0.88)} />
            <B p={[0, -0.075, 0.131]} s={[0.07, 0.015, 0.01]} c={shade(look.skin, 0.6)} />
            {look.moustache && <B p={[0, -0.045, 0.134]} s={[0.12, 0.03, 0.012]} c={look.hair ?? PAL.black} />}
            {look.beard && <B p={[0, -0.1, 0.11]} s={[0.24, 0.1, 0.06]} c={look.hair ?? PAL.black} />}
            {look.bindi && <B p={[0, 0.07, 0.132]} s={[0.025, 0.025, 0.006]} c="#c81d25" />}
            {look.specs && <>
              {[-1, 1].map((s) => <B key={`g${s}`} p={[s * 0.06, 0.03, 0.14]} s={[0.07, 0.055, 0.008]} c="#1f2630" />)}
              {[-1, 1].map((s) => <B key={`gl${s}`} p={[s * 0.06, 0.03, 0.142]} s={[0.05, 0.035, 0.006]} c="#9fc4dc" />)}
            </>}
            {look.cap && <>
              <B p={[0, 0.17, 0]} s={[0.29, 0.07, 0.29]} c={look.cap} />
              <B p={[0, 0.145, 0.18]} s={[0.24, 0.02, 0.12]} c={shade(look.cap, 0.8)} />
            </>}
          </group>
          <Arm side={-1} a={pose.lArm ?? { pitch: 0.05 }} look={look} hold={holdL} />
          <Arm side={1} a={pose.rArm ?? { pitch: 0.05 }} look={look} hold={holdR} />
        </group>
      </group>
    </group>
  );
};
