// PLUGGABLE SPATIAL FORCE FIELDS (engine v4): reusable, deterministic time-varying force fields for Rapier simulations.
// Works with any destructible world: tornadoes (VortexField), black holes (AttractorField), shockwaves (RadialBlastField), gusts (WindField).
import type { V3 } from "./sim";

export type ForceSample = {
  /** World force vector (Newtons) applied to a body at this position/velocity. */
  force: V3;
  /** Optional world torque (N*m) for swirling tumble. */
  torque?: V3;
  /** Scalar structural stress (Newtons) compared against a piece's breakForce while intact. */
  stress: number;
  /** Normalized direction of push/pull (used for subtle pre-break lean/rattle). */
  dir: V3;
};

export type ForceField = {
  id: string;
  sample: (p: V3, v: V3, mass: number, area: number, t: number) => ForceSample;
};

export type VortexSpec = {
  id?: string;
  /** Center [x, z] on the ground at time t (seconds). */
  center: (t: number) => [number, number];
  /** Core wall radius (m) at time t. Peak wind happens at r = coreRadius. */
  coreRadius: (t: number) => number;
  /** Peak tangential wind speed (m/s) at the core wall at time t. */
  windSpeed: (t: number) => number;
  /** Funnel height (m) at time t. */
  height: (t: number) => number;
  /** +1 counter-clockwise (Northern Hemisphere), -1 clockwise. */
  spin?: 1 | -1;
  /** Air density kg/m^3 (default 1.225). */
  airDensity?: number;
  /** Drag coefficient multiplier (default 1.35 for flat boxy shapes). */
  dragCoeff?: number;
  /** Vertical updraft ratio relative to tangential wind (default 0.42). */
  updraftRatio?: number;
  /** Inward suction ratio relative to tangential wind (default 0.36). */
  suctionRatio?: number;
};

/**
 * Rankine-style swirling vortex (tornado / cyclone / hypercane).
 * Uses relative aerodynamic drag F = 0.5 * rho * Cd * A * |v_rel| * v_rel plus core suction & helical updraft,
 * so light debris whips up early while heavy cars/walls lift naturally and orbit inside the funnel instead of flying to infinity.
 */
export function vortexField(spec: VortexSpec): ForceField {
  const spin = spec.spin ?? 1;
  const rho = spec.airDensity ?? 1.225;
  const cd = spec.dragCoeff ?? 1.35;
  const updraftRatio = spec.updraftRatio ?? 0.42;
  const suctionRatio = spec.suctionRatio ?? 0.36;

  return {
    id: spec.id ?? "vortex",
    sample(p, v, mass, area, t) {
      const [cx, cz] = spec.center(t);
      const rCoreBase = Math.max(0.5, spec.coreRadius(t));
      const vMax = Math.max(0, spec.windSpeed(t));
      const H = Math.max(10, spec.height(t));
      if (vMax < 0.5) return { force: [0, 0, 0], stress: 0, dir: [0, 1, 0] };

      const y = Math.max(0, p[1]);
      // Funnel widens slightly with altitude so orbiting debris forms a classic cone silhouette
      const hFrac = Math.min(1.15, y / H);
      const rCore = rCoreBase * (1 + 0.65 * hFrac);

      // Slight sinusoidal funnel wobble with height for organic motion
      const wobX = Math.sin(t * 1.4 + y * 0.045) * rCoreBase * 0.14 * hFrac;
      const wobZ = Math.cos(t * 1.15 + y * 0.04) * rCoreBase * 0.14 * hFrac;
      const dx = p[0] - (cx + wobX);
      const dz = p[2] - (cz + wobZ);
      const r = Math.hypot(dx, dz);

      // Far-field cutoff for speed
      if (r > rCore * 11 || y > H * 1.25) return { force: [0, 0, 0], stress: 0, dir: [0, 1, 0] };

      const invR = r > 1e-4 ? 1 / r : 0;
      const rx = dx * invR; // outward radial unit vector
      const rz = dz * invR;
      // Tangential unit vector (counter-clockwise when viewed from +Y if spin = +1)
      const tx = -rz * spin;
      const tz = rx * spin;

      // Rankine tangential speed profile: linear inside core, smooth power decay outside
      const u = r / rCore;
      const profile = u < 1 ? (0.35 + 0.65 * u) : Math.pow(1 / u, 0.78);
      const vTan = vMax * profile;

      // Radial suction: pulls inward strongly outside the wall, balances near r ~ 0.9 * rCore so debris visibly orbits in the funnel
      const targetR = rCore * (0.9 + 0.35 * hFrac);
      const radialPull = r > targetR
        ? -vMax * suctionRatio * Math.min(1.35, (r - targetR) / (rCore * 0.7)) * Math.pow(rCore / Math.max(rCore, r), 0.52)
        : vMax * 0.22 * (1 - r / Math.max(0.5, targetR));

      // Updraft: mass-stratified height ceiling so light debris (leaves/bins/roofs) climbs high up the wide funnel
      // while heavy concrete slabs/cars churn lower down, forming a continuous conical debris sheath instead of a flat ring.
      const upEnv = Math.exp(-Math.pow((r - rCore * 0.85) / (rCore * 1.65), 2));
      const massNorm = Math.min(1, Math.max(0, (Math.log10(Math.max(10, mass)) - 1) / 3.0));
      const ceilFrac = 0.64 - massNorm * 0.40; // ~0.64 H for light pieces, ~0.24 H for heavy building slabs
      const heightBrake = hFrac > ceilFrac
        ? -0.65 * ((hFrac - ceilFrac) / 0.28)
        : (1 - 0.72 * (hFrac / Math.max(0.12, ceilFrac)));
      const vUp = vMax * updraftRatio * upEnv * heightBrake;

      // Local target wind velocity
      const wx = tx * vTan + rx * radialPull;
      const wy = vUp;
      const wz = tz * vTan + rz * radialPull;

      // Relative velocity for aerodynamic drag (keeps airborne pieces orbiting naturally)
      const relX = wx - v[0];
      const relY = wy - v[1];
      const relZ = wz - v[2];
      const relSpd = Math.hypot(relX, relY, relZ);

      // Drag force F = 0.5 * rho * Cd * A * |v_rel| * v_rel
      const dragK = 0.5 * rho * cd * area * relSpd;
      let fx = dragK * relX;
      let fy = dragK * relY;
      let fz = dragK * relZ;

      // Centripetal containment force keeps orbiting cars/walls/roofs wrapped tightly around the visible funnel wall
      const orbitalBand = Math.exp(-Math.pow((r - rCore * 1.2) / (rCore * 2.1), 2));
      const holdAccel = Math.min(82, (vTan * vTan) / Math.max(2.5, r) * 0.55) * orbitalBand;
      if (r > rCore * 0.65) {
        fx -= rx * holdAccel * mass;
        fz -= rz * holdAccel * mass;
      }

      // Soft vertical ceiling spring above piece's stratified ceiling
      const softCeil = ceilFrac + 0.08;
      if (hFrac > softCeil) {
        fy -= mass * Math.min(45, (hFrac - softCeil) * 95);
      }

      // Lift assist near the ground inside the funnel wall (pressure-drop suction lifts roofs/cars)
      const liftEnv = Math.exp(-Math.pow(r / (rCore * 1.65), 2)) * Math.max(0, 1 - y / (H * 0.36));
      fy += 0.26 * rho * area * vTan * vTan * liftEnv;

      // Clamp extreme force spikes so small pieces stay numerically rock-solid
      const maxF = mass * 160;
      const fMag = Math.hypot(fx, fy, fz);
      if (fMag > maxF && fMag > 1e-5) {
        const s = maxF / fMag;
        fx *= s; fy *= s; fz *= s;
      }

      // Structural stress evaluated on a stationary piece (v = 0) so break thresholds are clean & predictable
      const wSpd = Math.hypot(wx, wy, wz);
      const stress = 0.5 * rho * cd * area * wSpd * wSpd + 0.28 * rho * area * vTan * vTan * liftEnv;

      // Swirling aerodynamic torque proportional to wind shear
      const tScale = Math.min(mass * 18, 0.08 * stress * Math.sqrt(area));
      const torque: V3 = [
        Math.sin(t * 3.1 + p[2] * 0.3) * tScale,
        spin * 0.7 * tScale,
        Math.cos(t * 2.7 + p[0] * 0.3) * tScale,
      ];

      const dirMag = Math.max(1e-5, wSpd);
      return {
        force: [fx, fy, fz],
        torque,
        stress,
        dir: [wx / dirMag, wy / dirMag, wz / dirMag],
      };
    },
  };
}

export type AttractorSpec = {
  id?: string;
  /** Singularity / gravity-well 3D center at time t. */
  center: (t: number) => V3;
  /** Gravitational parameter GM (m^3/s^2) at time t. */
  strength: (t: number) => number;
  /** Optional tangential swirl factor (0..1) for accretion-disk spiral. */
  swirl?: number;
  /** Softening radius (m) to prevent infinite force at r -> 0. */
  softening?: number;
  /** Max acceleration clamp (m/s^2). */
  maxAccel?: number;
};

/** Point-gravity attractor (black hole / mini singularity). Ready for "black hole in a garage" simulations. */
export function attractorField(spec: AttractorSpec): ForceField {
  const swirl = spec.swirl ?? 0.25;
  const soft = spec.softening ?? 1.2;
  const maxAccel = spec.maxAccel ?? 220;

  return {
    id: spec.id ?? "attractor",
    sample(p, _v, mass, _area, t) {
      const c = spec.center(t);
      const gm = Math.max(0, spec.strength(t));
      if (gm <= 1e-4) return { force: [0, 0, 0], stress: 0, dir: [0, 0, 0] };

      const dx = c[0] - p[0], dy = c[1] - p[1], dz = c[2] - p[2];
      const r2 = dx * dx + dy * dy + dz * dz;
      const r = Math.sqrt(r2);
      const accel = Math.min(maxAccel, gm / (r2 + soft * soft));
      const invR = r > 1e-4 ? 1 / r : 0;
      const ux = dx * invR, uy = dy * invR, uz = dz * invR;

      // Optional orbital swirl around Y axis
      const sx = -uz * swirl, sz = ux * swirl;
      const fx = (ux + sx) * accel * mass;
      const fy = uy * accel * mass;
      const fz = (uz + sz) * accel * mass;
      const stress = accel * mass;

      return { force: [fx, fy, fz], stress, dir: [ux, uy, uz] };
    },
  };
}

export type RadialBlastSpec = {
  id?: string;
  origin: V3;
  at: number;
  /** Expanding shockwave front speed (m/s), e.g. 343 for Mach 1. */
  speed: number;
  /** Peak pressure force scale at 1 m. */
  power: number;
  /** Shell thickness (m). */
  thickness?: number;
  /** Upward loft bias (0..1). */
  loft?: number;
};

/** Expanding spherical blast wave (shockwave / supersonic punch / explosion). */
export function radialBlastField(spec: RadialBlastSpec): ForceField {
  const thick = spec.thickness ?? 6;
  const loft = spec.loft ?? 0.35;

  return {
    id: spec.id ?? "blast",
    sample(p, _v, mass, area, t) {
      const k = t - spec.at;
      if (k < 0) return { force: [0, 0, 0], stress: 0, dir: [0, 1, 0] };
      const dx = p[0] - spec.origin[0], dy = p[1] - spec.origin[1], dz = p[2] - spec.origin[2];
      const r = Math.hypot(dx, dy, dz);
      const front = spec.speed * k;
      const distFromFront = Math.abs(r - front);
      if (distFromFront > thick) return { force: [0, 0, 0], stress: 0, dir: [0, 1, 0] };

      const env = Math.cos((distFromFront / thick) * (Math.PI / 2));
      const mag = Math.min(mass * 240, (spec.power * area * env) / (r * r + 4));
      const invR = r > 1e-4 ? 1 / r : 0;
      const ux = dx * invR, uy = Math.max(loft, dy * invR), uz = dz * invR;
      const n = Math.hypot(ux, uy, uz) || 1;
      return {
        force: [(ux / n) * mag, (uy / n) * mag, (uz / n) * mag],
        stress: mag,
        dir: [ux / n, uy / n, uz / n],
      };
    },
  };
}
