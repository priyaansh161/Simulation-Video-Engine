// Video 001 · Acts 3–5 + cold open + ending: everything beyond Earth's surface.
// One shot list; each shot is a "surface", "cruise", "globe" or "deep" scene with its own subject.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { sequence, shotAt, speaking, type ShotDef } from "./seq";
import { Actor, type Pose } from "../../three/Actor";
import { Comet, Earth, FrameKick, ISS, MilkyWay, Nebula, Planet, SaturnRings, Star, Stars, Voyager, faceLatLon, type Vec3 } from "../../three/SpaceKit";
import { Terrain } from "../../three/Terrain";
import { FlatSkyline } from "../../three/FlatBuildings";
import { Model } from "../../three/Model";
import { Pigeon } from "../../three/Props";
import { PostFX } from "../../three/PostFX";
import { MetricHud, coverageGaps, type Metric } from "../../kit/Metrics";
import { SunRig } from "../../kit/SunRig";
import { SoundBed, blipCue, boomCue, impactCue, type Cue } from "../../kit/SoundBed";
import { Tag, Title } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

type Key =
  | "open_nebula" | "open_title"
  | "escape" | "india" | "to_moon" | "moon_land" | "moon_prints" | "earthrise"
  | "j26" | "mars" | "mars_sights" | "europa" | "red_spot" | "titan" | "titan_fly" | "leave_sun" | "voyager"
  | "comets" | "proxima" | "clocks" | "j70" | "arrive"
  | "milky" | "pigeon";

type Info = { jump?: number; speed?: string; place?: string; skip?: string; tags?: { text: string; at: number; tone?: "cyan" | "pink" | "danger" }[] };
const INFO: Partial<Record<Key, Info>> = {
  open_nebula: { jump: 70, speed: "99.99999999% LIGHT", place: "ORION NEBULA · 1,344 ly" },
  escape: { jump: 25, speed: "12.8 km/s", place: "LEAVING EARTH", tags: [{ text: "EARTH ESCAPE VELOCITY · 11.2 km/s", at: 2.5, tone: "danger" }] },
  india: { jump: 25, speed: "12.8 km/s", place: "INDIA · 1,463,865,525 PEOPLE", tags: [{ text: "Official boundaries of India · World Bank 2025", at: 1.5 }] },
  to_moon: { jump: 25, speed: "6.3 km/s", place: "EN ROUTE TO THE MOON", skip: "+15.6 HOURS" },
  moon_land: { jump: 25, place: "THE MOON · 1/6 g", tags: [{ text: "GRAVITY · 1.62 m/s²", at: 1.5 }] },
  moon_prints: { jump: 25, place: "THE MOON", tags: [{ text: "APOLLO FOOTPRINTS · 1969–1972", at: 1.0, tone: "pink" }] },
  earthrise: { jump: 25, place: "THE MOON" },
  j26: { jump: 26, speed: "18.1 km/s", place: "MOON → MARS", skip: "+144 DAYS" },
  mars: { jump: 26, place: "MARS · 0.38 g", tags: [{ text: "225 MILLION km FROM EARTH (AVG)", at: 1.5 }] },
  mars_sights: { jump: 26, place: "MARS", tags: [{ text: "OLYMPUS MONS · 21.9 km", at: 1.0, tone: "pink" }, { text: "BLUE SUNSET", at: 6.5 }] },
  europa: { jump: 27, speed: "25.7 km/s", place: "EUROPA · MOON OF JUPITER", skip: "+248 DAYS", tags: [{ text: "JUPITER · 11× EARTH'S WIDTH", at: 3.0 }] },
  red_spot: { jump: 27, place: "EUROPA", tags: [{ text: "GREAT RED SPOT · WIDER THAN EARTH", at: 1.0, tone: "pink" }] },
  titan: { jump: 28, speed: "36.3 km/s", place: "TITAN · MOON OF SATURN", skip: "+207 DAYS", tags: [{ text: "LAKES OF LIQUID METHANE", at: 5.5 }] },
  titan_fly: { jump: 28, place: "TITAN", tags: [{ text: "AIR 1.5× EARTH'S · GRAVITY 0.14 g", at: 1.5 }] },
  leave_sun: { jump: 29, speed: "51.3 km/s", place: "LEAVING THE SOLAR SYSTEM", tags: [{ text: "FASTER THAN THE SUN'S ESCAPE SPEED", at: 2.5, tone: "danger" }] },
  voyager: { jump: 29, speed: "51.3 km/s", place: "INTERSTELLAR SPACE", skip: "+YEARS", tags: [{ text: "VOYAGER 1 · LAUNCHED 1977", at: 2.0, tone: "pink" }] },
  comets: { jump: 45, speed: "4.4% LIGHT", place: "THE OORT CLOUD" },
  proxima: { jump: 55, speed: "86% LIGHT", place: "PROXIMA CENTAURI · 4.24 ly", tags: [{ text: "EARTH: 4.9 YEARS · YOU: 2.5 YEARS", at: 4.5, tone: "pink" }] },
  clocks: { jump: 55, speed: "86% LIGHT", place: "TIME DILATION" },
  j70: { jump: 70, speed: "99.99999999% LIGHT", place: "TIME ×32,000 SLOWER", tags: [{ text: "1 SECOND FOR YOU = 9 HOURS ON EARTH", at: 5.0, tone: "danger" }] },
  arrive: { jump: 70, speed: "99.99999999% LIGHT", place: "ORION NEBULA", tags: [{ text: "EARTH: 1,344 YEARS · YOU: 15 DAYS", at: 0.8, tone: "pink" }] },
  milky: { jump: 70, place: "THE MILKY WAY" },
  pigeon: { jump: 70, speed: "0 km/h", place: "EARTH" },
};

const DEFS: ShotDef<Key>[] = [
  { key: "open_nebula", lines: ["L001", "L002"], lead: 2.0, gap: 1.2, tail: 1.2 },
  { key: "open_title", lines: ["L003"], lead: 0.5, tail: 3.2 },
  { key: "escape", lines: ["L028"], lead: 1.0, tail: 1.6 },
  { key: "india", lines: ["L029"], lead: 0.8, tail: 2.2 },
  { key: "to_moon", lines: ["L030"], lead: 1.4, tail: 1.0 },
  { key: "moon_land", lines: ["L031"], lead: 1.4, tail: 1.6 },
  { key: "moon_prints", lines: ["L032"], lead: 0.6, tail: 1.0 },
  { key: "earthrise", lines: ["L033"], lead: 0.8, tail: 2.6 },
  { key: "j26", lines: ["L034"], lead: 0.6, tail: 2.2 },
  { key: "mars", lines: ["L035"], lead: 0.6, tail: 1.4 },
  { key: "mars_sights", lines: ["L036"], lead: 0.6, tail: 1.8 },
  { key: "europa", lines: ["L037"], lead: 1.2, tail: 1.2 },
  { key: "red_spot", lines: ["L038"], lead: 0.6, tail: 1.8 },
  { key: "titan", lines: ["L039"], lead: 1.2, tail: 0.8 },
  { key: "titan_fly", lines: ["L040"], lead: 0.6, tail: 1.6 },
  { key: "leave_sun", lines: ["L041"], lead: 1.0, tail: 1.6 },
  { key: "voyager", lines: ["L042"], lead: 1.0, tail: 2.6 },
  { key: "comets", lines: ["L043"], lead: 1.0, tail: 1.8 },
  { key: "proxima", lines: ["L044"], lead: 1.0, tail: 1.8 },
  { key: "clocks", lines: ["L045"], lead: 0.6, tail: 1.4 },
  { key: "j70", lines: ["L046"], lead: 1.2, tail: 1.4 },
  { key: "arrive", lines: ["L047"], lead: 0.8, tail: 2.6 },
  { key: "milky", lines: ["L048"], lead: 1.4, tail: 2.6 },
  { key: "pigeon", lines: ["L049"], lead: 1.6, tail: 1.6 },
];

const ALL = sequence(DEFS);
const idx = (k: Key) => ALL.shots.findIndex((s) => s.key === k);
/** Cold open = first two shots; middle = Acts 3–5; ending = last two. Each is its own composition. */
function slice(a: number, b: number) {
  const shots = ALL.shots.slice(a, b), t0 = shots[0].start, end = shots[shots.length - 1].start + shots[shots.length - 1].dur;
  return { shots, start: t0, duration: end - t0 };
}
export const OPEN = slice(0, idx("escape"));
export const SPACE = slice(idx("escape"), idx("milky"));
export const ENDING = slice(idx("milky"), ALL.shots.length);

// ── surface sets: ground texture, gravity look, sky contents ──
const SURF: Partial<Record<Key, { ground: [number, number, number]; sky: string; key: string }>> = {
  moon_land: { ground: [128, 128, 130], sky: "#000000", key: "moon" }, moon_prints: { ground: [128, 128, 130], sky: "#000000", key: "moon" }, earthrise: { ground: [128, 128, 130], sky: "#000000", key: "moon" },
  mars: { ground: [176, 92, 52], sky: "#c9926a", key: "mars" }, mars_sights: { ground: [176, 92, 52], sky: "#c9926a", key: "mars" },
  europa: { ground: [222, 214, 200], sky: "#000000", key: "europa" }, red_spot: { ground: [222, 214, 200], sky: "#000000", key: "europa" },
  titan: { ground: [150, 104, 52], sky: "#d99a4a", key: "titan" }, titan_fly: { ground: [150, 104, 52], sky: "#d99a4a", key: "titan" },
};

function SceneContent({ k, lt, dur, frame }: { k: Key; lt: number; dur: number; frame: number }) {
  const u = lt / dur;
  const surf = SURF[k];
  const orbit = 0.4 + lt * 0.05;
  let cam = { pos: [Math.sin(orbit) * 6, 1.6, Math.cos(orbit) * 6] as Vec3, look: [0, 1.1, 0] as Vec3, fov: 45 };
  let poses: Pose[] = [{ clip: "idle", t: lt }];
  let remyPos: Vec3 = [0, 0, 0], remyRot: Vec3 = [0, 0.4, 0], lock = false, showRemy = true;
  const items: React.ReactNode[] = [];
  let stars = { count: 4000, blue: 0 };

  if (surf) {
    // standing on a world: ground plane + sky colour; Remy lands at the start of the first shot on each world
    const first = ["moon_land", "mars", "europa", "titan"].includes(k);
    const landK = first ? smooth(lt / 1.2) : 1;
    remyPos = [0, (1 - landK) * 12, 0];
    poses = first && lt < 1.2 ? [{ clip: "jumpA", t: 0.65 }] : first && lt < 1.9 ? [{ clip: "jumpA", t: 1.07 + (lt - 1.2) }] : [{ clip: k === "earthrise" || k === "red_spot" || k === "mars_sights" ? "lookAround" : "idle", t: lt }];
    lock = first && lt < 1.2;
    items.push(<Terrain key="g" kind={surf.key as "moon" | "mars" | "europa" | "titan"} size={1000} seed={surf.key.length * 3 + 1} pad={14} rocks={34} />);
    if (surf.sky === "#000000") items.push(<fog key="f0" attach="fog" args={["#050505", 250, 520]} />);
    if (surf.sky !== "#000000") items.push(<fog key="f" attach="fog" args={[surf.sky, 60, k.startsWith("titan") ? 600 : 1800]} />, <color key="c" attach="background" args={[surf.sky]} />);
    // landing dust
    if (first && lt > 1.2 && lt < 4.5) { const d = (lt - 1.2) / 3.3; items.push(<mesh key="dust" rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}><ringGeometry args={[0.5 + d * 6, 1.5 + d * 8, 40]} /><meshBasicMaterial color="#d9d2c4" transparent opacity={(1 - d) * 0.45} side={2} depthWrite={false} /></mesh>); }
    cam = { pos: [Math.sin(orbit) * 7, 1.4, Math.cos(orbit) * 7], look: [0, 2.2, 0], fov: 50 };
    if (k.startsWith("moon") || k === "earthrise") {
      items.push(<Earth key="e" position={[-1400, 520, -4200]} radius={190} spin={lt * 0.02} />);
      if (k === "moon_prints") {
        items.push(<group key="flag" position={[2.4, 0, -1.6]}><mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.03, 0.03, 2.2, 6]} /><meshStandardMaterial color="#ddd" /></mesh><mesh position={[0.45, 1.85, 0]}><planeGeometry args={[0.9, 0.55]} /><meshStandardMaterial color="#f2f2f2" side={2} /></mesh></group>);
        for (let i = 0; i < 14; i++) items.push(<mesh key={`fp${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[1.2 + i * 0.35, 0.02, -0.6 + (i % 2) * 0.25]}><planeGeometry args={[0.13, 0.3]} /><meshBasicMaterial color="#5e5e60" /></mesh>);
        cam = { pos: [3.5, 1.3, 2.5], look: [1.8, 0.4, -0.6], fov: 48 };
      }
      if (k === "earthrise") cam = { pos: [2.2, 1.0, 3.5], look: [-260, 120, -900], fov: 42 };
    }
    if (k.startsWith("mars")) {
      items.push(<mesh key="om" position={[600, 0, -1500]}><coneGeometry args={[900, 220, 7]} /><meshStandardMaterial color="#9c5634" flatShading /></mesh>);
      if (k === "mars_sights") { const sun = smooth((lt - 6) / 3); items.push(<Star key="s" position={[-300, 60 - sun * 50, -1200]} radius={14} color="#cfe9ff" />, <mesh key="blue" position={[-300, 30, -1150]}><sphereGeometry args={[120, 24, 16]} /><meshBasicMaterial color="#6fb6ff" transparent opacity={0.25 * sun} depthWrite={false} /></mesh>); cam = { pos: [Math.sin(orbit) * 7, 1.4, Math.cos(orbit) * 7], look: lt < 6 ? [200, 60, -900] : [-200, 40, -900], fov: 50 }; }
    }
    if (k === "europa" || k === "red_spot") {
      items.push(<Planet key="j" kind="jupiter" position={[-900, 1300, -3400]} radius={1500} spin={0.6 + lt * 0.01} />);
      if (k === "red_spot") { cam = { pos: [3, 1.2, 4], look: [-500, 900, -2400], fov: 40 }; }
    }
    if (k.startsWith("titan")) {
      items.push(<group key="sat" position={[700, 700, -2600]}><Planet kind="saturn" position={[0, 0, 0]} radius={500} /><SaturnRings position={[0, 0, 0]} radius={500} /></group>);
      items.push(<mesh key="lake" rotation={[-Math.PI / 2, 0, 0]} position={[-60, 0.05, -120]}><circleGeometry args={[80, 48]} /><meshStandardMaterial color="#3b2a17" metalness={0.8} roughness={0.15} /></mesh>);
      if (k === "titan_fly") { const up = smooth((lt - 3.5) / 3); remyPos = [0, up * 3.5 + Math.sin(lt * 5) * 0.15 * up, 0]; poses = [{ clip: "jumpA", t: up > 0 ? 0.62 + Math.sin(lt * 6) * 0.08 : 0.3 }]; lock = up > 0; cam = { pos: [5, 3.2, 7], look: [0, 3.2, 0], fov: 48 }; }
    }
  } else if (k === "escape") {
    // Remy rockets off Earth: the planet falls away below him
    const alt = 4e5 + Math.pow(u, 1.4) * 1.2e7;
    items.push(<Earth key="e" position={[0, -(6.371e6 + alt), 0]} radius={6.371e6} quat={faceLatLon(25, 55)} />);
    poses = [{ clip: "jumpA", t: 0.6 }]; lock = true;
    cam = { pos: [2, 4, 2.5], look: [0, -2, 0], fov: 55 + u * 10 };
    if (lt < 1.0) items.push(<mesh key="flash" position={[0, -1, 0]}><sphereGeometry args={[3 * (1 - lt), 16, 12]} /><meshBasicMaterial color="#bff6ff" transparent opacity={1 - lt} toneMapped={false} /></mesh>);
  } else if (k === "india") {
    // floating above a slowly turning Earth, India highlighted (official boundaries)
    const q = faceLatLon(22, 79 + (1 - u) * 25, [0.25, 0.55, 1]);
    items.push(<Earth key="e" position={[0, -3.5, -14]} radius={7} quat={q} highlight="356" clouds={false} />);
    poses = [{ clip: "laying", t: lt }]; remyRot = [0.4, 0.8, -1.2]; remyPos = [-3.2, 1.5, -2]; lock = false;
    cam = { pos: [0, 2.0, 7], look: [0, -1.5, -10], fov: 42 };
  } else if (k === "to_moon" || k === "j26" || k === "leave_sun" || k === "voyager") {
    // cruising through space; a destination grows or a home shrinks
    poses = [{ clip: "laying", t: lt }]; remyRot = [0.3 + Math.sin(lt * 0.3) * 0.1, 0.6 + lt * 0.05, -1.3]; remyPos = [0, 0, 0];
    cam = { pos: [Math.sin(orbit) * 5, 1.5, Math.cos(orbit) * 5], look: [0, 0, 0], fov: 45 };
    if (k === "to_moon") { const g = 2 + Math.pow(u, 2) * 60; items.push(<Planet key="m" kind="moon" position={[-30, 10, -400]} radius={g} spin={lt * 0.02} />); cam = { pos: [3.5, 1.2, 4.5], look: [-3, 1, -12], fov: 46 }; }
    if (k === "j26") { const g = 1 + Math.pow(u, 2.2) * 70; items.push(<Planet key="m" kind="mars" position={[25, -8, -500]} radius={g} spin={lt * 0.03} atmosphere="#d98a5a" />); cam = { pos: [-3.5, 1.2, 4.5], look: [3, -0.5, -12], fov: 46 }; }
    if (k === "leave_sun") { const s = 60 * (1 - u * 0.9); items.push(<Star key="sun" position={[0, 0, 900]} radius={s} color="#fff1c8" />); cam = { pos: [0, 2, -6], look: [0, 0, 60], fov: 50 }; }
    if (k === "voyager") { items.push(<Voyager key="v" position={[-3.5 + lt * 0.25, 0.5, -3]} rotY={lt * 0.1} />); cam = { pos: [1.5, 1.2, 5], look: [-1.5, 0.5, -2], fov: 45 }; }
  } else if (k === "comets") {
    // hopping comet to comet: Remy rides one, others streak past
    const n = 7, period = dur / n, ci = Math.floor(lt / period), cu = (lt % period) / period;
    poses = cu < 0.25 ? [{ clip: "jumpA", t: 0.3 + cu * 1.6 }] : cu < 0.8 ? [{ clip: "jumpA", t: 0.62 }] : [{ clip: "jumpA", t: 1.07 + (cu - 0.8) * 3 }];
    lock = cu >= 0.25 && cu < 0.8;
    items.push(<Comet key={`c${ci}`} position={[0, -2.4, 0]} size={2.2} seed={`k${ci}`} />);
    items.push(<Comet key={`n${ci}`} position={[30 - cu * 30, -2.4 + (1 - cu) * 8, -60 + cu * 60]} size={2.2} seed={`k${ci + 1}`} />);
    cam = { pos: [6, 2, 7], look: [0, 0, -4], fov: 48 };
    stars = { count: 4000, blue: Math.min(0.15, ci * 0.02) };
  } else if (k === "proxima") {
    items.push(<Star key="prox" position={[-120, 40, -900]} radius={45} color="#ff7a4a" />, <Planet key="pb" kind="mars" position={[12, -5, -60]} radius={9} spin={lt * 0.02} />);
    poses = [{ clip: "laying", t: lt }]; remyRot = [0.3, 0.6, -1.3]; cam = { pos: [3, 1.2, 5], look: [-4, 1.5, -20], fov: 46 };
    stars = { count: 4000, blue: 0.3 };
  } else if (k === "clocks") {
    poses = [{ clip: "laying", t: lt }]; remyRot = [0.3, 0.6, -1.3]; cam = { pos: [2.5, 1, 4.5], look: [0, 0.3, 0], fov: 40 };
    stars = { count: 4000, blue: 0.35 };
  } else if (k === "j70") {
    poses = [{ clip: "laying", t: lt }]; remyRot = [0.2, 0, -1.4];
    stars = { count: 6000, blue: smooth(u * 1.2) * 0.97 };
    cam = { pos: [0, 0.8, 4.5], look: [0, 0.2, -10], fov: 55 };
  } else if (k === "arrive" || k === "open_nebula") {
    items.push(<Nebula key="neb" position={[0, 0, -1100]} size={900} t={lt} count={3500} />);
    poses = [{ clip: k === "arrive" ? "lookAround" : "laying", t: lt }]; remyRot = k === "arrive" ? [0, Math.PI + 0.3, 0] : [0.2, 0.3, -1.3]; lock = k === "arrive";
    cam = { pos: [Math.sin(orbit * 0.4) * 4 + 1.5, 1.2, 5.5], look: [0, 1.0, -30], fov: 50 };
    stars = { count: 5000, blue: k === "open_nebula" ? 0.6 : 0.25 };
  } else if (k === "open_title") {
    showRemy = false;
  } else if (k === "milky") {
    items.push(<MilkyWay key="mw" position={[0, -60, -1200]} size={900} />);
    poses = [{ clip: "lookAround", t: lt }]; remyRot = [0, Math.PI, 0]; lock = true;
    cam = { pos: [2, 1.5, 4], look: [0, -10, -300], fov: 52 };
    stars = { count: 2500, blue: 0 };
  } else if (k === "pigeon") {
    showRemy = false;
  }
  return { cam, poses, remyPos, remyRot, lock, showRemy, items, stars, surf: !!surf };
}

// ── HUD metrics (engine v2): every shot shows jump, speed, distance from Earth, gravity, place and the clock ──
const DIST: Partial<Record<Key, string>> = {
  open_nebula: "1,344 ly", india: "400 km", to_moon: "0-384,400 km", moon_land: "384,400 km", moon_prints: "384,400 km", earthrise: "384,400 km",
  j26: "384,400 km", mars: "225 million km", mars_sights: "225 million km", europa: "~630 million km", red_spot: "~630 million km",
  titan: "~1.3 billion km", titan_fly: "~1.3 billion km", leave_sun: "~1.3 billion km", voyager: "24 billion km", comets: "~1.5 ly", proxima: "4.24 ly", clocks: "4.24 ly", j70: "~1,300 ly", arrive: "1,344 ly", milky: "1,344 ly", pigeon: "0 km",
};
const GRAV: Partial<Record<Key, string>> = { moon_land: "1.62", moon_prints: "1.62", earthrise: "1.62", pigeon: "9.81", mars: "3.71", mars_sights: "3.71", europa: "1.31", red_spot: "1.31", titan: "1.35", titan_fly: "1.35" };
const kAt = (t: number) => shotAt(ALL.shots, t);
const clockStr = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const METRICS: Metric[] = [
  { id: "jump", label: "JUMP", value: (t) => `${INFO[kAt(t).key as Key]?.jump ?? 25}` },
  { id: "speed", label: "SPEED", unit: "", value: (t) => INFO[kAt(t).key as Key]?.speed ?? "0 km/h" },
  { id: "dist", label: "DISTANCE FROM EARTH", value: (t) => { const s = kAt(t); if (s.key === "escape") return `${Math.round((4e5 + Math.pow((t - s.start) / s.dur, 1.4) * 1.2e7) / 1000).toLocaleString("en-US")} km`; return DIST[s.key as Key] ?? "-"; } },
  { id: "g", label: "LOCAL GRAVITY", unit: "m/s²", value: (t) => GRAV[kAt(t).key as Key] ?? "≈ 0" },
  { id: "place", label: "WHERE YOU ARE", value: (t) => (INFO[kAt(t).key as Key]?.place ?? "-").split(" · ")[0] },
  { id: "el", label: "YOUR CLOCK", value: (t) => clockStr(t), filler: true },
];
const SPACE_CUES: Cue[] = ALL.shots.flatMap((s) => {
  const k = s.key as Key, land = ["moon_land", "mars", "europa", "titan"].includes(k);
  const out: Cue[] = [blipCue(s.start + 0.3)];
  if (k === "escape") out.push(boomCue(s.start + 0.2));
  else if (land) out.push(impactCue(s.start + 1.2, 3e6), { src: "sfx/whoosh_up.mp3", at: s.start + 0.2, vol: 0.5 });
  else if (["j26", "leave_sun", "india", "to_moon"].includes(k)) out.push({ src: "sfx/whoosh_up.mp3", at: s.start + 0.2, vol: 0.55 });
  else if (k === "arrive" || k === "milky") out.push({ src: "sfx/earth_zoom.mp3", at: s.start + 0.2, vol: 0.5 });
  return out;
});
const PIGEON_AT = ALL.shots.find((x) => x.key === "pigeon")!.start;
const VOICE_ALL = speaking(ALL.lines);

/** Renders a slice of the shot list (t is relative to the slice start). */
const SpaceSlice: React.FC<{ part: ReturnType<typeof slice> }> = ({ part }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps + part.start;
  const shot = shotAt(part.shots, t);
  const lt = t - shot.start, k = shot.key as Key;
  const sc = SceneContent({ k, lt, dur: shot.dur, frame });
  const info = INFO[k];
  const fadeIn = interpolate(lt, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(lt, [shot.dur - 0.4, shot.dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rel = (s: number) => Math.round((s - part.start) * fps);
  if (frame === 0) { const gaps = coverageGaps(METRICS, part.duration); if (gaps.length) console.warn("HUD: fewer than 3 metrics at", gaps); }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {part.shots.flatMap((s) => s.lineStarts).map((l) => <Sequence key={l.id} from={rel(l.start)}><Audio src={staticFile(`voice/v001/${l.id}.mp3`)} /></Sequence>)}
      {k !== "open_title" && k !== "pigeon" && (
        <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
          <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }} shadows>
            <FrameKick />
            <PerspectiveCamera makeDefault fov={sc.cam.fov} near={0.05} far={5e10} position={sc.cam.pos} onUpdate={(c) => c.lookAt(...sc.cam.look)} />
            {!sc.surf || SURF[k]?.sky === "#000000" ? <Stars count={sc.stars.count} blueShift={sc.stars.blue} size={1.6} seed={k.startsWith("j70") ? "rel" : "s"} /> : null}
            <ambientLight intensity={0.18} />
            <SunRig target={[0, 0, 0]} offset={[-30, 25, 35]} extent={45} intensity={2.3} color="#fff4e0" shadows={sc.surf} />
            <hemisphereLight args={["#cfe0ff", "#2a2a2a", 0.35]} />
            {sc.items}
            {sc.showRemy && <Actor poses={sc.poses} position={sc.remyPos} rotation={sc.remyRot} lockHipY={sc.lock} look="flat" />}
            <PostFX ao={0} jitter={0} strength={0.55} threshold={0.82} radius={0.5} />
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      {k === "open_title" && <TitleCard lt={lt} dur={shot.dur} />}
      {k === "pigeon" && <PigeonCallback lt={lt} />}
      {k === "clocks" && <Clocks lt={lt} />}

      {k !== "open_title" && <MetricHud metrics={METRICS} t={t} opacity={Math.min(fadeIn, fadeOut)} />}
      <div style={{ position: "absolute", right: 50, top: 560, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-end" }}>
        {info?.place && <Tag text={info.place} at={shot.start + 0.4} until={shot.start + shot.dur - 0.3} />}
        {info?.skip && <Tag text={`⏩ ${info.skip}`} at={shot.start + 0.2} until={shot.start + 3.5} tone="pink" />}
        {info?.tags?.map((g) => <Tag key={g.text} text={g.text} at={shot.start + g.at} until={shot.start + shot.dur - 0.3} tone={g.tone} />)}
      </div>
      <SoundBed
        music={part.start < PIGEON_AT ? [{ src: "music/v001_space.mp3", from: 0, to: Math.min(part.duration, PIGEON_AT - part.start + 1), vol: 1, fade: 0.8 }, ...(PIGEON_AT < part.start + part.duration ? [{ src: "music/v001_earth.mp3", from: PIGEON_AT - part.start - 0.2, to: part.duration, vol: 1, fade: 0.8 }] : [])] : [{ src: "music/v001_earth.mp3", from: 0, to: part.duration, vol: 1, fade: 0.8 }]}
        altitude={(tt) => (kAt(tt + part.start).key === "pigeon" ? 0 : 150000)} speed={() => 0} space="space"
        cues={SPACE_CUES.map((c) => ({ ...c, at: c.at - part.start })).filter((c) => c.at > -1)} voiceActive={(tt) => VOICE_ALL(tt + part.start)} musicVol={0.3}
      />
      {k === "escape" && <AbsoluteFill style={{ background: "#e8fbff", opacity: interpolate(lt, [0, 0.1, 0.7], [0.8, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />}
    </AbsoluteFill>
  );
};

const TitleCard: React.FC<{ lt: number; dur: number }> = ({ lt, dur }) => {
  const op = interpolate(lt, [0, 0.6, dur - 0.6, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.bgLight} 0%, ${C.bgMid} 48%, ${C.bgDark} 100%)`, opacity: op, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 24 }}>
      <Title at={0.8} size={70}>WHAT IF EVERY JUMP</Title>
      <Title at={1.2} size={96} color={C.cyanCore} tilt={-4}>TOOK YOU TWICE AS HIGH?</Title>
    </AbsoluteFill>
  );
};

/** Ending: same street, ages later, the pigeon on the same spot. */
const PigeonCallback: React.FC<{ lt: number }> = ({ lt }) => {
  const { width, height } = useVideoConfig();
  const op = interpolate(lt, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: op, backgroundColor: "#cfe8f7" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault fov={38} position={[1.6 - lt * 0.05, 0.55, 2.4]} onUpdate={(c) => c.lookAt(0.2, 0.25, 0)} />
        <color attach="background" args={["#cfe8f7"]} />
        <fog attach="fog" args={["#cfe8f7", 60, 600]} />
        <hemisphereLight args={["#e6f4ff", "#8f9aa8", 1.2]} />
        <directionalLight position={[30, 60, 20]} intensity={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#5b6470" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -7]}><planeGeometry args={[600, 5]} /><meshStandardMaterial color="#b9b4a8" roughness={1} /></mesh>
        <FlatSkyline z={-22} x0={-80} x1={80} seed="pg1" hMin={14} hMax={40} />
        <FlatSkyline z={-60} x0={-120} x1={120} seed="pg2" hMin={30} hMax={90} />
        <Model look="flat" name="lamp" position={[-2.6, 0, -6]} /><Model look="flat" name="hydrant" position={[2.4, 0, -6.5]} /><Model look="flat" name="bench" position={[5, 0, -7]} yaw={0.2} />
        <Pigeon position={[0, 0, 0]} headTilt={Math.sin(lt * 1.3) * 0.3} rotY={-2.4} />
      </ThreeCanvas>
      <div style={{ position: "absolute", right: 90, top: 90 }}><Tag text="EARTH · 1,344 YEARS LATER" at={0.6} /></div>
    </AbsoluteFill>
  );
};

/** Two clocks: yours vs Earth's. Earth's races as speed climbs. */
const Clocks: React.FC<{ lt: number }> = ({ lt }) => {
  const op = interpolate(lt, [0.3, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const face = (label: string, ang: number, col: string) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ width: 260, height: 260, borderRadius: "50%", border: `6px solid ${col}`, boxShadow: glow(col, 0.8), position: "relative", background: "rgba(7,26,58,0.6)" }}>
        <div style={{ position: "absolute", left: 127, top: 30, width: 6, height: 100, background: col, transformOrigin: "50% 100%", transform: `rotate(${ang}deg)`, borderRadius: 3 }} />
      </div>
      <div style={{ fontFamily: FONT.title, fontSize: 30, letterSpacing: 3, color: C.text }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 170, display: "flex", justifyContent: "center", gap: 160, opacity: op }}>
      {face("YOUR CLOCK", lt * 30, C.cyanCore)}
      {face("EARTH'S CLOCK", lt * 30 * (1 + Math.pow(lt, 2) * 0.6), C.pinkLight)}
    </div>
  );
};

export const V001Open: React.FC = () => <SpaceSlice part={OPEN} />;
export const V001Space: React.FC = () => <SpaceSlice part={SPACE} />;
export const V001Ending: React.FC = () => <SpaceSlice part={ENDING} />;
void Img; void random; void ISS;
