// ENGINE v5.4 REACTIVE NPC & CIVIC ESCALATION CHOREOGRAPHY KIT (DIRECTION_GITA §4):
// Never empty the street when an anomaly begins! Provides drop-in reactive blocky NPCs, responders,
// patrol cruisers with real flashing strobe pools, hazmat trucks, bomb-squad robots, failing drones,
// and closing shop shutters so every episode can stage grounded human & institutional reactions in a few lines!
import React from "react";
import { BlockyPerson, type PersonLook, type PersonPose } from "./BlockyPerson";
import { surfaceMat } from "./Flat";
import { EmergencyStrobeLight } from "./WorldMood";
import type { V3 } from "../physics/sim";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (u: number) => {
  const c = clamp01(u);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// Curated responder & commuter looks (bright, readable silhouettes in sunlit worlds)
export const RESPONDER_LOOKS: Record<"police" | "sergeant" | "hivis" | "hazmat", PersonLook> = {
  police:   { skin: "#d9a37c", top: "#1e3254", bottom: "#182438", cap: "#14223a", watch: "#222", buttons: true, collar: "#284068" },
  sergeant: { skin: "#c88f68", top: "#f2f5f9", bottom: "#1c2636", cap: "#14223a", watch: "#c9a14a", buttons: true, collar: "#dce4ee", moustache: true },
  hivis:    { skin: "#d49a6a", top: "#d9f028", sleeve: "#1e3254", bottom: "#1b2434", cap: "#14223a", watch: "#222" },
  hazmat:   { skin: "#202732", top: "#f5c71a", sleeve: "#f5c71a", bottom: "#e8b812", shoe: "#1b2028", cap: "#f5c71a", specs: true },
};

export const CROWD_LOOKS: PersonLook[] = [
  { skin: "#d49a6a", top: "#e63b30", bottom: "#273852", bag: "#1e2736", watch: "#222" },
  { skin: "#c2845a", top: "#2988e0", bottom: "#222d3e", specs: true, longHair: true },
  { skin: "#e0b38d", top: "#34b856", bottom: "#323d4d", cap: "#f2992e" },
  { skin: "#b5764c", top: "#f4b932", bottom: "#263348", dupatta: "#e0483f", longHair: true, bindi: true },
  { skin: "#d9a37c", top: "#8e5fd6", bottom: "#232e42", bag: "#e0483f" },
  { skin: "#c88f68", top: "#f2f5f8", bottom: "#2b3a55", collar: "#cfd8e3", moustache: true },
];

export type NpcBehavior =
  | "idle"
  | "walk"
  | "sprint"
  | "backAway"
  | "raiseDevice"
  | "point"
  | "wave"
  | "halt"
  | "flinch"
  | "cordon";

export type NpcActorProps = {
  position: V3;
  yaw?: number;
  look: PersonLook;
  behavior?: NpcBehavior;
  t: number;
  phase?: number;
  /** Optional world point this NPC turns their head to stare at! */
  lookAt?: V3;
  holdL?: React.ReactNode;
  holdR?: React.ReactNode;
};

/** Reactive blocky NPC with readable natural posture, head-tracking toward anomalies & held props. */
export const NpcActor: React.FC<NpcActorProps> = ({
  position,
  yaw = 0,
  look,
  behavior = "idle",
  t,
  phase = 0,
  lookAt,
  holdL,
  holdR,
}) => {
  let headYaw = Math.sin(t * 0.9 + phase) * 0.14;
  let headPitch = 0;
  if (lookAt) {
    const dx = lookAt[0] - position[0];
    const dz = lookAt[2] - position[2];
    const dy = lookAt[1] - (position[1] + 1.55);
    const targetYaw = Math.atan2(dx, dz);
    let diff = ((targetYaw - yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    headYaw = Math.max(-1.05, Math.min(1.05, diff));
    headPitch = Math.max(-0.45, Math.min(0.45, -Math.atan2(dy, Math.hypot(dx, dz) + 0.01)));
  }

  let pose: PersonPose = { headYaw, headPitch };
  let yBob = 0;

  if (behavior === "walk") {
    const ph = t * 6.8 + phase;
    const sw = Math.sin(ph) * 0.52;
    yBob = Math.abs(Math.cos(ph)) * 0.03;
    pose = { step: sw, lArm: { pitch: sw * 0.65 }, rArm: { pitch: -sw * 0.65 }, headYaw, headPitch };
  } else if (behavior === "sprint") {
    const ph = t * 13.5 + phase;
    const sw = Math.sin(ph) * 0.85;
    yBob = Math.abs(Math.cos(ph)) * 0.07;
    pose = { lean: 0.24, step: sw, lArm: { pitch: sw * 0.95 + 0.25 }, rArm: { pitch: -sw * 0.95 + 0.25 }, headYaw: headYaw * 0.5, headPitch: -0.15 };
  } else if (behavior === "backAway") {
    const ph = t * 5.2 + phase;
    const sw = Math.sin(ph) * 0.34;
    yBob = Math.abs(Math.cos(ph)) * 0.02;
    pose = {
      lean: -0.08,
      step: -sw,
      lArm: { pitch: 0.72, roll: 0.18 },
      rArm: { pitch: 0.86, roll: -0.15 },
      headYaw,
      headPitch,
    };
  } else if (behavior === "raiseDevice") {
    const sway = Math.sin(t * 2.4 + phase) * 0.08;
    pose = {
      lArm: { pitch: 0.18 + sway },
      rArm: { pitch: 1.42 + sway * 0.6, yaw: -0.12 + sway, roll: 0.05 },
      headYaw,
      headPitch: headPitch + 0.08,
    };
  } else if (behavior === "wave") {
    // Expressive overhead friendly wave: arm lifted high waving clearly side-to-side!
    const w = Math.sin(t * 10.5 + phase);
    yBob = Math.abs(Math.sin(t * 5.25 + phase)) * 0.035;
    pose = {
      lean: 0.03,
      lArm: { pitch: 0.14 + w * 0.06, roll: 0.12 },
      rArm: { pitch: 2.38 + w * 0.18, roll: -0.34 + w * 0.46, yaw: 0.12 },
      headYaw: headYaw + w * 0.05,
      headPitch: headPitch - 0.05,
    };
  } else if (behavior === "halt") {
    // Urgent animated STOP gesture (Police Sergeant / warning bystanders back!)
    const p = Math.sin(t * 8.5 + phase);
    yBob = Math.abs(p) * 0.02;
    pose = {
      lean: 0.06,
      lArm: { pitch: 1.52 + p * 0.18, roll: 0.28 + p * 0.14 },
      rArm: { pitch: 1.66 - p * 0.18, roll: -0.24 - p * 0.14 },
      headYaw,
      headPitch,
    };
  } else if (behavior === "flinch") {
    // Visibly startled crouch throwing both arms up defensively shielding head from a blast!
    const sh = Math.sin(t * 28 + phase) * 0.06;
    yBob = -0.14;
    pose = {
      lean: -0.22,
      step: -0.25,
      lArm: { pitch: 1.98 + sh, roll: 0.36 },
      rArm: { pitch: 2.04 - sh, roll: -0.36 },
      headYaw,
      headPitch: 0.24,
    };
  } else if (behavior === "point") {
    const g = Math.sin(t * 5.0 + phase) * 0.12;
    pose = {
      lArm: { pitch: 0.18 },
      rArm: { pitch: 1.55 + g, roll: 0.08 + g * 0.4 },
      headYaw,
      headPitch,
    };
  } else if (behavior === "cordon") {
    const g = Math.sin(t * 4.5 + phase) * 0.10;
    pose = {
      lArm: { pitch: 0.92 + g, roll: 0.62 },
      rArm: { pitch: 0.92 - g, roll: -0.62 },
      headYaw,
      headPitch,
    };
  }

  return (
    <BlockyPerson
      position={[position[0], position[1] + yBob, position[2]]}
      yaw={yaw}
      look={look}
      pose={pose}
      holdL={holdL}
      holdR={holdR}
    />
  );
};

/** Helper to orient an NPC's full body directly toward a world target point. */
export function npcFace(from: V3, to: V3): number {
  return Math.atan2(to[0] - from[0], to[2] - from[2]);
}

/** Helper to move an NPC smoothly between A and B over `[t0, t1]` and orient automatically along motion (or face target). */
export function moveBetween(a: V3, b: V3, t: number, t0: number, t1: number): { pos: V3; yaw: number; moving: boolean } {
  const u = smooth((t - t0) / Math.max(0.001, t1 - t0));
  const pos: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
  return { pos, yaw, moving: t > t0 && t < t1 };
}

/**
 * Glossy Police Patrol Cruiser with opening driver door + flashing red/blue lightbar casting real colored light!
 */
export const PoliceCruiser: React.FC<{
  position: V3;
  yaw?: number;
  t: number;
  strobes?: boolean;
  doorOpen?: number; // 0..1
  phase?: number;
}> = ({ position, yaw = 0, t, strobes = true, doorOpen = 0, phase = 0 }) => {
  const redOn = Math.floor(t * 9 + phase * 4) % 2 === 0;
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* Dark navy lower body + crisp white doors */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow material={surfaceMat("#161f2e", "paint")}>
        <boxGeometry args={[4.45, 0.66, 1.88]} />
      </mesh>
      <mesh position={[0.05, 0.58, 0]} castShadow receiveShadow material={surfaceMat("#f4f7fb", "paint")}>
        <boxGeometry args={[2.05, 0.64, 1.91]} />
      </mesh>
      {/* Glossy cabin + roof */}
      <mesh position={[-0.14, 1.14, 0]} castShadow material={surfaceMat("#223e5c", "glass")}>
        <boxGeometry args={[2.25, 0.56, 1.66]} />
      </mesh>
      <mesh position={[-0.14, 1.44, 0]} castShadow material={surfaceMat("#f4f7fb", "paint")}>
        <boxGeometry args={[2.18, 0.08, 1.64]} />
      </mesh>
      {/* Optional swung-open driver door */}
      {doorOpen > 0.01 && (
        <group position={[0.85, 0.58, 0.94]} rotation={[0, -doorOpen * 1.05, 0]}>
          <mesh position={[-0.52, 0, 0.04]} castShadow material={surfaceMat("#f4f7fb", "paint")}>
            <boxGeometry args={[1.05, 0.62, 0.09]} />
          </mesh>
        </group>
      )}
      {/* Roof emergency lightbar + REAL colored strobe light pool! */}
      <group position={[-0.08, 1.56, 0]}>
        <mesh material={surfaceMat("#242b35", "metal")}>
          <boxGeometry args={[0.26, 0.10, 1.18]} />
        </mesh>
        <mesh position={[0, 0.02, -0.34]} userData={{ noAO: true }}>
          <boxGeometry args={[0.28, 0.14, 0.44]} />
          <meshBasicMaterial color={strobes && redOn ? "#ff2638" : "#661820"} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.02, 0.34]} userData={{ noAO: true }}>
          <boxGeometry args={[0.28, 0.14, 0.44]} />
          <meshBasicMaterial color={strobes && !redOn ? "#2684ff" : "#163058"} toneMapped={false} />
        </mesh>
      </group>
      {strobes && <EmergencyStrobeLight position={[0, 2.2, 0]} t={t} phase={phase} intensity={18} distance={20} />}
      {/* Wheels + glowing headlights */}
      {[[-1.38, 0.92], [1.38, 0.92], [-1.38, -0.92], [1.38, -0.92]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]} castShadow material={surfaceMat("#191e26", "matte")}>
          <cylinderGeometry args={[0.36, 0.36, 0.26, 10]} />
        </mesh>
      ))}
      {[-0.64, 0.64].map((z) => (
        <mesh key={z} position={[2.24, 0.62, z]} userData={{ noAO: true }}>
          <boxGeometry args={[0.06, 0.18, 0.34]} />
          <meshBasicMaterial color="#fff8da" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** White-and-yellow Hazmat / Emergency Response Van. */
export const HazmatTruck: React.FC<{ position: V3; yaw?: number; t?: number }> = ({ position, yaw = 0, t = 0 }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    {/* Rear box body with bright yellow hazard stripe */}
    <mesh position={[-0.9, 1.75, 0]} castShadow receiveShadow material={surfaceMat("#f4f7fa", "paint")}>
      <boxGeometry args={[5.2, 2.45, 2.35]} />
    </mesh>
    <mesh position={[-0.9, 1.45, 0]} castShadow material={surfaceMat("#f6c924", "paint")}>
      <boxGeometry args={[5.24, 0.42, 2.39]} />
    </mesh>
    {/* Cab */}
    <mesh position={[2.65, 1.25, 0]} castShadow material={surfaceMat("#f4f7fa", "paint")}>
      <boxGeometry args={[1.95, 1.75, 2.25]} />
    </mesh>
    <mesh position={[3.15, 1.65, 0]} material={surfaceMat("#254566", "glass")}>
      <boxGeometry args={[1.05, 0.72, 2.08]} />
    </mesh>
    <EmergencyStrobeLight position={[2.5, 2.5, 0]} t={t} phase={0.35} intensity={12} distance={14} />
    {[[-2.4, 1.15], [2.4, 1.15], [-2.4, -1.15], [2.4, -1.15]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.46, z]} rotation={[Math.PI / 2, 0, 0]} castShadow material={surfaceMat("#191e26", "matte")}>
        <cylinderGeometry args={[0.46, 0.46, 0.32, 10]} />
      </mesh>
    ))}
  </group>
);

/** Tracked yellow bomb-squad / inspection robot with articulated camera mast. */
export const BombSquadRobot: React.FC<{ position: V3; yaw?: number; active?: boolean; t?: number }> = ({
  position,
  yaw = 0,
  active = true,
  t = 0,
}) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.22, 0]} castShadow material={surfaceMat("#f2c228", "paint")}>
      <boxGeometry args={[0.72, 0.24, 0.96]} />
    </mesh>
    {[-0.4, 0.4].map((x) => (
      <mesh key={x} position={[x, 0.16, 0]} castShadow material={surfaceMat("#1f242c", "matte")}>
        <boxGeometry args={[0.14, 0.30, 1.06]} />
      </mesh>
    ))}
    <mesh position={[0, 0.56, 0.15]} castShadow material={surfaceMat("#2d3642", "metal")}>
      <boxGeometry args={[0.08, 0.52, 0.08]} />
    </mesh>
    <group position={[0, 0.86, 0.18]} rotation={[0, active ? Math.sin(t * 2.1) * 0.25 : 0.35, active ? 0 : 0.28]}>
      <mesh castShadow material={surfaceMat("#1c232d", "metal")}>
        <boxGeometry args={[0.24, 0.16, 0.20]} />
      </mesh>
      <mesh position={[0, 0, 0.11]} userData={{ noAO: true }}>
        <circleGeometry args={[0.045, 12]} />
        <meshBasicMaterial color={active ? "#42f587" : "#3a4048"} toneMapped={false} />
      </mesh>
    </group>
  </group>
);

/**
 * Police / news quadcopter drone with spinning rotors and optional electronics-failure wobble & crash!
 * `failAge < 0` = hovering steadily; `failAge >= 0` = wobbles, loses lift, and slams onto the ground!
 */
export const SurveillanceDrone: React.FC<{
  position: V3;
  yaw?: number;
  t: number;
  failAge?: number;
  floorY?: number;
}> = ({ position, yaw = 0, t, failAge = -1, floorY = 0.18 }) => {
  const failing = failAge >= 0;
  const dropY = failing ? Math.max(floorY, position[1] - 0.5 * 9.81 * failAge * failAge) : position[1] + Math.sin(t * 3.2) * 0.14;
  const landed = failing && dropY <= floorY + 0.02;
  const wobbleX = failing && !landed ? Math.sin(failAge * 26) * 0.65 : landed ? 0.45 : Math.sin(t * 2.1) * 0.04;
  const wobbleZ = failing && !landed ? Math.cos(failAge * 22) * 0.72 : landed ? 0.85 : Math.cos(t * 1.7) * 0.04;
  const spin = landed ? 0 : t * (failing ? 9 : 48);

  return (
    <group position={[position[0], dropY, position[2]]} rotation={[wobbleX, yaw + (failing && !landed ? failAge * 3.5 : 0), wobbleZ]}>
      <mesh castShadow material={surfaceMat("#1c232d", "metal")}>
        <boxGeometry args={[0.58, 0.22, 0.62]} />
      </mesh>
      <mesh position={[0, -0.18, 0.16]} material={surfaceMat("#11161d", "glass")}>
        <boxGeometry args={[0.20, 0.16, 0.22]} />
      </mesh>
      {[[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].map(([ax, az], i) => (
        <group key={i} position={[ax, 0.06, az]}>
          <mesh position={[-ax * 0.5, -0.02, -az * 0.5]} material={surfaceMat("#313a48", "metal")}>
            <boxGeometry args={[Math.abs(ax) + 0.08, 0.04, 0.06]} />
          </mesh>
          <mesh rotation={[0, spin + i, 0]} userData={{ noAO: true }}>
            <boxGeometry args={[0.42, 0.015, 0.05]} />
            <meshBasicMaterial color="#9eb0c4" transparent opacity={landed ? 0.9 : 0.45} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.04, 0.33]} userData={{ noAO: true }}>
        <boxGeometry args={[0.06, 0.06, 0.03]} />
        <meshBasicMaterial color={failing ? "#ff3b30" : "#3bff84"} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Metallic storefront roller shutter that smoothly closes (`closed` 0 = open, 1 = fully slammed shut). */
export const ClosingShutter: React.FC<{
  position: V3;
  width?: number;
  height?: number;
  closed: number;
}> = ({ position, width = 4.2, height = 3.0, closed }) => {
  const c = clamp01(closed);
  const hNow = Math.max(0.18, height * c);
  return (
    <group position={position}>
      <mesh position={[0, height - hNow / 2, 0]} castShadow receiveShadow material={surfaceMat("#8b95a2", "metal")}>
        <boxGeometry args={[width, hNow, 0.08]} />
      </mesh>
    </group>
  );
};
