// PovScene: a whole first-person scene from a short description. Declare a SceneDef with a `player` (commands) and pick a world;
// physics, camera, effects, overlays and sound cues all follow automatically. See engine/README.md "POV scenes".
import { withJitter } from "../three/Flat";
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PhysicsImpacts, DeformableSlab, usePhysics } from "../physics/Physics";
import type { Baked, SceneDef } from "../physics/sim";
import { PostFX } from "../three/PostFX";
import { FrameKick } from "../three/SpaceKit";
import { boomCue, impactCue, takeoffCue, type Cue } from "../kit/SoundBed";
import { povCamera, playerAt, type PovOpts } from "./rig";
import { BoomCone, PovBody, PovOverlay, SkidDust, SpeedStreaks } from "./Effects";
import { WORLDS, type Layer } from "./Worlds";

const layerMats = new Map<string, THREE.MeshStandardMaterial>();
/** Layer with `cell`: per-tile lightness jitter (paving / tiles / regolith patches), same shader as flatMat. */
const layerMat = (c: string, cell: number) => { const k = `${c}|${cell}`; if (!layerMats.has(k)) layerMats.set(k, withJitter(new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1 }), cell)); return layerMats.get(k)!; };
/** Ground made of flat layers with a circular hole + deformable slab per ground landing (so craters can be cut INTO the ground). */
const PovGround: React.FC<{ sim: Baked; t: number; layers: Layer[]; groundTop: number }> = ({ sim, t, layers, groundTop }) => {
  const holes = sim.impacts.filter((i) => i.crater.show && Math.abs(i.def.pos[1] - groundTop) < 0.6 && layers[0].rect[0] < i.def.pos[0] && i.def.pos[0] < layers[0].rect[1] && layers[0].rect[2] < i.def.pos[2] && i.def.pos[2] < layers[0].rect[3]).map((i) => ({ x: i.def.pos[0], z: i.def.pos[2], R: i.crater.R * 1.7, im: i }));
  const key = holes.map((h) => `${h.x.toFixed(1)},${h.z.toFixed(1)},${h.R.toFixed(1)}`).join("|");
  const geos = useMemo(() => layers.map((l) => {
    const [x0, x1, z0, z1] = l.rect, sh = new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x1, -z0), new THREE.Vector2(x1, -z1), new THREE.Vector2(x0, -z1)]);
    for (const h of holes) if (h.x - h.R > x0 && h.x + h.R < x1 && h.z - h.R > z0 && h.z + h.R < z1) { const p = new THREE.Path(); p.absarc(h.x, -h.z, h.R, 0, Math.PI * 2, true); sh.holes.push(p); }
    const g = new THREE.ShapeGeometry(sh, 28); g.rotateX(-Math.PI / 2); return g;
  }), [key, layers]); // eslint-disable-line react-hooks/exhaustive-deps
  const topColor = (x: number, z: number) => { let c = layers[0].color; for (const l of layers) if (x > l.rect[0] && x < l.rect[1] && z > l.rect[2] && z < l.rect[3]) c = l.color; return c; };
  return (
    <>
      {layers.map((l, i) => l.cell ? <mesh key={i} geometry={geos[i]} position={[0, l.y, 0]} receiveShadow material={layerMat(l.color, l.cell)} /> : <mesh key={i} geometry={geos[i]} position={[0, l.y, 0]} receiveShadow><meshStandardMaterial color={l.color} flatShading roughness={1} /></mesh>)}
      {holes.map((h, i) => (
        <DeformableSlab key={i} radius={h.R} thickness={1.5} color={topColor(h.x, h.z)} position={[h.x, Math.max(...layers.filter((l) => h.x > l.rect[0] && h.x < l.rect[1] && h.z > l.rect[2] && h.z < l.rect[3]).map((l) => l.y)), h.z]}
          craters={[{ x: 0, z: 0, R: h.im.crater.R, depth: h.im.crater.depth, k: t - h.im.def.at }]} />
      ))}
    </>
  );
};

/** Sound cues from the physics events: footsteps while running, take-off, landing (by energy), sonic boom. */
export function povCues(sim: Baked): Cue[] {
  const pl = sim.player!, out: Cue[] = [], g = 9.81;
  for (const e of pl.events) {
    if (e.kind === "land") out.push(impactCue(e.at, e.E));
    else if (e.kind === "takeoff") out.push(takeoffCue(e.at - 0.05, (e.speed * e.speed) / (2 * g)));
    else if (e.kind === "boom") out.push(boomCue(e.at));
  }
  let s = -1;
  for (let f = 0; f <= pl.frames; f++) {
    const on = f < pl.frames && playerAt(sim, f / sim.fps).grounded && playerAt(sim, f / sim.fps).hspeed > 2.5;
    if (on && s < 0) s = f; if (!on && s >= 0) { const t0 = s / sim.fps, len = (f - s) / sim.fps; for (let c = 0; c < len; c += 4) out.push({ src: "sfx/footsteps_run.mp3", at: t0 + c, vol: 0.5, len: Math.min(4, len - c) }); s = -1; }
  }
  return out;
}

export const PovScene: React.FC<{
  def: SceneDef; world?: keyof typeof WORLDS; opts?: PovOpts; body?: boolean; sound?: boolean; bloom?: boolean; ao?: number; jitter?: number; children?: (sim: Baked, t: number) => React.ReactNode; overlay?: (sim: Baked, t: number) => React.ReactNode;
}> = ({ def, world = "street", opts, body = true, sound = true, bloom = true, ao = 0.8, jitter, children, overlay }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig(), t = frame / fps;
  const w = WORLDS[world];
  const full = useMemo<SceneDef>(() => ({ ...def, gravity: def.gravity ?? w.gravity, ground: def.ground ?? w.ground }), [def, w]);
  const sim = usePhysics(full);
  const cues = useMemo(() => (sim && sound ? povCues(sim) : []), [sim, sound]);
  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;
  const cam = povCamera(sim, t, opts), st = playerAt(sim, t), alt = st.p[1] - w.groundTop;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {cues.map((c, i) => <Sequence key={i} from={Math.max(0, Math.round(c.at * fps))} durationInFrames={Math.max(1, Math.round((c.len ?? 6) * fps))}><Audio src={staticFile(c.src)} volume={c.vol ?? 1} /></Sequence>)}
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <AimedCamera makeDefault fov={cam.fov} near={0.08} far={80000} position={cam.pos} look={cam.look} roll={cam.roll} />
        <w.Scene focus={st.p} alt={alt} />
        <PovGround sim={sim} t={t} layers={w.layers} groundTop={w.groundTop} />
        <PhysicsImpacts sim={sim} t={t} />
        {body && <PovBody sim={sim} t={t} />}
        <SpeedStreaks sim={sim} t={t} /><BoomCone sim={sim} t={t} /><SkidDust sim={sim} t={t} />
        {children?.(sim, t)}
        {(bloom || ao > 0) && <PostFX strength={bloom ? 0.25 : 0} threshold={0.92} radius={0.4} ao={ao} aoRadius={0.8} jitter={jitter} />}
      </ThreeCanvas>
      <PovOverlay sim={sim} t={t} groundTop={w.groundTop} />
      {overlay?.(sim, t)}
    </AbsoluteFill>
  );
};
