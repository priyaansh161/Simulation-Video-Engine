// AWKWARD SCALE 05 · the whole video (≈ 8:23): hook (a flash-forward to the proton) -> Acts 1-4 in one continuous take ->
// rewind to the tapri -> end card with the tagline + Up Next -> channel outro.
// Composition time ct maps to "virtual" story time vt; the Scene, HUD and physics all run on vt.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { Background } from "../../kit/Background";
import { Title } from "../../kit/Text";
import { C, FONT } from "../../theme";
import { FOG } from "./TapriDetail";
import { Act1Hud, AudioTrack, Scene } from "./Act1";
import { Act2Hud } from "./Act2";
import { DeepHud } from "./DeepHud";
import { deepEnv } from "./Deep";
import { clamp01, smooth, type Sfx } from "./data";

export const HOOK_END = 19.6, STORY_END = 471, REWIND_END = 481.6, FINAL_END = 488, CARD_END = 498;
export const FULL_DURATION = CARD_END + OUTRO_SECONDS;

const lin = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [t0, v0] = k[i - 1], [t1, v1] = k[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0); }
  return k[k.length - 1][1];
};
const REWIND: [number, number][] = [[471, 459.8], [472.5, 425], [474, 352], [475.5, 300], [476.6, 255], [477.6, 215], [478.6, 175], [479.6, 130], [480.6, 90], [481.6, 36.0]];
/** story time shown at composition second ct */
export function virtualT(ct: number) {
  if (ct < HOOK_END) return 326 + ct * (350.4 - 326) / HOOK_END;
  if (ct < STORY_END) return Math.max(20, ct);
  if (ct < REWIND_END) return lin(ct, REWIND);
  return 36.0 + (ct - REWIND_END);
}

const EXTRA_SFX: Sfx[] = [
  // hook: falling towards the proton
  { src: "sfx/v005_atom_hum.mp3", at: 0, dur: 19.6, vol: 0.34, loop: true },
  { src: "sfx/v005_proton_hum.mp3", at: 8.5, dur: 11.1, vol: 0.3, loop: true },
  ...[2.1, 4.6, 6.9, 9.8, 12.6, 15.1].map((t) => ({ src: "sfx/v005_electron_sparkle.mp3", at: t, dur: 0.8, vol: 0.25 })),
  { src: "sfx/v005_bloom_flash.mp3", at: 19.3, dur: 2, vol: 0.85 },
  // rewind
  { src: "sfx/v005_rewind.mp3", at: 471, dur: 10.6, vol: 0.7, loop: true },
  { src: "sfx/v005_bloom_flash.mp3", at: 481.4, dur: 2, vol: 0.6 },
  // back at the tapri: the high pour replays
  { src: "sfx/v005_mumbai_street.mp3", at: 481.6, dur: 6.4, vol: 0.3, loop: true },
  { src: "sfx/v005_stove_kettle.mp3", at: 481.6, dur: 6.4, vol: 0.16, loop: true },
  { src: "sfx/v005_chai_pour.mp3", at: 482.35, dur: 4, vol: 0.6 },
  { src: "sfx/v005_spill_splat.mp3", at: 483.8, dur: 1.4, vol: 0.65 },
  { src: "sfx/v005_runoff_patter.mp3", at: 484.75, dur: 1.6, vol: 0.55 },
];
const ExtraAudio: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {EXTRA_SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * fps)} durationInFrames={Math.round(s.dur * fps)}>
          <Audio src={staticFile(s.src)} loop={s.loop}
            volume={(lf) => { const age = lf / fps; return s.vol * Math.min(1, age / 0.15) * clamp01((s.dur - age) / 0.4); }} />
        </Sequence>
      ))}
    </>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps, op = smooth(0, 0.6, t) * (1 - smooth(9.4, 10, t));
  const moon = 120 + 60 * smooth(2.2, 9.5, t);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Background drift={0.1} bloomX={0.5} bloomY={0.4} grain />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center" }}>
        <Title at={0.3} size={54}>Simulations where reality gets pushed</Title>
        <Title at={0.7} size={54} color={C.cyanCore}>until it gets awkward.</Title>
      </div>
      <div style={{ position: "absolute", left: 360, right: 360, top: 400, height: 470, borderRadius: 28, background: "rgba(6,18,40,0.7)",
        border: `2px solid ${C.cyan}66`, boxShadow: `0 0 60px ${C.cyan}22`, opacity: smooth(1.4, 2.0, t), transform: `translateY(${(1 - smooth(1.4, 2.0, t)) * 30}px)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 60, top: 54, fontFamily: FONT.body, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: C.pink }}>UP NEXT</div>
        <div style={{ position: "absolute", left: 60, top: 104, width: 640, fontFamily: FONT.title, fontSize: 62, lineHeight: 1.08, color: C.text }}>
          What If the Moon Came Closer Every Day?
        </div>
        <div style={{ position: "absolute", left: 60, top: 330, fontFamily: FONT.mono, fontSize: 22, color: C.textDim }}>subscribe so Fred can show you</div>
        {/* the Moon, getting closer */}
        <div style={{ position: "absolute", right: 120 - moon / 4, top: 235 - moon / 2, width: moon, height: moon, borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #f4f1e8 0%, #cfcabd 55%, #8f8a80 100%)", boxShadow: "0 0 70px rgba(255,250,230,0.35)" }}>
          {[[0.3, 0.35, 0.16], [0.6, 0.55, 0.22], [0.42, 0.7, 0.1], [0.68, 0.28, 0.09]].map(([x, y, r], i) => (
            <div key={i} style={{ position: "absolute", left: `${x * 100 - r * 50}%`, top: `${y * 100 - r * 50}%`, width: `${r * 100}%`, height: `${r * 100}%`, borderRadius: "50%", background: "rgba(120,115,105,0.45)" }} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const V005Full: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ct = frame / fps, vt = virtualT(ct), base = vt - ct;
  const inStory = ct >= HOOK_END && ct < STORY_END;
  const noTags = !inStory;
  const gray = vt > 181 ? deepEnv(vt).gray : 0;
  const rewinding = ct >= STORY_END && ct < REWIND_END;
  const fadeIn = smooth(0, 0.8, ct);
  const flash = ct > HOOK_END - 0.25 && ct < HOOK_END + 0.8 ? (ct < HOOK_END ? (ct - (HOOK_END - 0.25)) / 0.25 : 1 - (ct - HOOK_END) / 0.8) : 0;
  const rflash = ct > REWIND_END - 0.15 && ct < REWIND_END + 0.5 ? (ct < REWIND_END ? (ct - (REWIND_END - 0.15)) / 0.15 : 1 - (ct - REWIND_END) / 0.5) : 0;
  const finalOut = smooth(FINAL_END - 0.7, FINAL_END, ct);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ct < FINAL_END && (
        <AbsoluteFill style={{ background: FOG, opacity: fadeIn * (1 - finalOut) }}>
          <AbsoluteFill style={{ filter: gray > 0.001 ? `grayscale(${gray.toFixed(3)})` : rewinding ? "saturate(0.6) contrast(1.15)" : undefined }}>
            <ThreeCanvas linear={false} shadows gl={{ logarithmicDepthBuffer: true, antialias: true }} width={1920} height={1080}>
              <Scene vt={vt} dbg={{}} />
            </ThreeCanvas>
          </AbsoluteFill>
          {vt < 181 && <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(255,214,160,0.10) 0%, rgba(255,190,120,0.04) 55%, rgba(40,70,120,0.06) 100%)", mixBlendMode: "soft-light" }} />}
          {/* HUD for whichever part of the story is on screen (tags only while the story runs forward) */}
          {vt < 115 ? <Act1Hud vt={vt} ct={ct} base={base} noTags={noTags} /> : vt < 181 ? <Act2Hud vt={vt} base={base} noTags={noTags} /> : <DeepHud vt={vt} base={base} noTags={noTags} />}
          {rewinding && (
            <AbsoluteFill style={{ pointerEvents: "none" }}>
              <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 6px)",
                transform: `translateY(${(ct * 240) % 6}px)` }} />
              <div style={{ position: "absolute", left: 56, top: 590, fontFamily: FONT.mono, fontWeight: 700, fontSize: 44, color: C.text, textShadow: "0 0 18px #7fe9ff",
                opacity: 0.6 + 0.4 * Math.abs(Math.sin(ct * 5)) }}>◀◀ REWIND</div>
            </AbsoluteFill>
          )}
          {ct >= REWIND_END && ct < FINAL_END && (
            <div style={{ position: "absolute", left: 56, top: 590, fontFamily: FONT.mono, fontSize: 24, letterSpacing: 3, color: C.cyanCore, textShadow: "0 1px 4px #000c",
              opacity: smooth(REWIND_END + 0.3, REWIND_END + 0.8, ct) }}>BACK AT THE TAPRI</div>
          )}
          <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash, rflash) * 0.9, pointerEvents: "none" }} />
        </AbsoluteFill>
      )}
      <Sequence from={Math.round(FINAL_END * fps)} durationInFrames={Math.round((CARD_END - FINAL_END) * fps)}><EndCard /></Sequence>
      <Sequence from={Math.round(CARD_END * fps)} durationInFrames={Math.round(OUTRO_SECONDS * fps)}><Outro line="Up next: what if the Moon came closer every day?" grain /></Sequence>
      <AudioTrack start={0} end={FINAL_END} />
      <ExtraAudio />
    </AbsoluteFill>
  );
};
