// DUAL-CHARACTER DIALOGUE, PUNCHY ANIME COMBAT SFX & DYNAMIC DUCKED SCORE FOR AWKWARD SCALE 04:
//   - Plays Gojo Satoru & Minato Namikaze dialogue at full crispness (1.0)
//   - Ducks SFX (0.40x) and music (0.14 vs 0.30) cleanly underneath character speech
//   - Lets anime combat SFX & battle score roar at full energy during pure-action choreography beats!
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { DIALOGUE_CUES, isDialogueSpeaking } from "./data";

type SfxCue = {
  src: string;
  at: number;
  dur: number;
  vol: number;
  loop?: boolean;
};

const SFX_BY_ACT: Record<1 | 2 | 3 | 4 | 5, SfxCue[]> = {
  1: [
    // Subtle Infinity hum as Gojo floats down
    { src: "sfx/v004_infinity_hum.mp3", at: 2.0, dur: 14.0, vol: 0.24, loop: true },
    // Kunai scatter volleys (16..27s)
    { src: "sfx/v004_kunai_throw.mp3", at: 17.2, dur: 2.5, vol: 0.72 },
    { src: "sfx/v004_kunai_throw.mp3", at: 20.4, dur: 2.5, vol: 0.72 },
    { src: "sfx/v004_kunai_throw.mp3", at: 23.6, dur: 2.5, vol: 0.72 },
    // Kunai freezing on Infinity (28..39s)
    { src: "sfx/v004_infinity_hum.mp3", at: 28.0, dur: 11.5, vol: 0.55, loop: true },
    // Yellow Flash 3-blink blitz!
    { src: "sfx/v004_raijin_blink.mp3", at: 41.4, dur: 1.8, vol: 0.85 },
    { src: "sfx/v004_raijin_blink.mp3", at: 44.9, dur: 1.8, vol: 0.85 },
    { src: "sfx/v004_raijin_blink.mp3", at: 48.1, dur: 1.8, vol: 0.85 },
    // Rasengan dive & frozen shock-ring
    { src: "sfx/v004_rasengan.mp3", at: 50.5, dur: 4.0, vol: 0.78 },
    { src: "sfx/v004_red_blast.mp3", at: 55.6, dur: 3.5, vol: 0.65 },
    // Asphalt Rasengan crater slam & Level 2 blink!
    { src: "sfx/v004_rasengan.mp3", at: 69.2, dur: 4.0, vol: 0.85 },
    { src: "sfx/v004_raijin_blink.mp3", at: 75.4, dur: 1.8, vol: 0.88 },
    // Lapse: Blue street implosion vortex (83.5..96s)
    { src: "sfx/v004_blue_vortex.mp3", at: 83.5, dur: 12.5, vol: 0.72, loop: true },
  ],
  2: [
    // Continuing Blue street vortex (0..19s)
    { src: "sfx/v004_blue_vortex.mp3", at: 0.0, dur: 19.0, vol: 0.68, loop: true },
    // Minato's 3 rooftop blink escapes
    { src: "sfx/v004_raijin_blink.mp3", at: 4.4, dur: 1.8, vol: 0.82 },
    { src: "sfx/v004_raijin_blink.mp3", at: 8.4, dur: 1.8, vol: 0.82 },
    { src: "sfx/v004_raijin_blink.mp3", at: 12.1, dur: 1.8, vol: 0.82 },
    // Reversal: Red charge & supersonic cannon fire
    { src: "sfx/v004_infinity_hum.mp3", at: 20.0, dur: 7.5, vol: 0.52, loop: true },
    { src: "sfx/v004_red_blast.mp3", at: 27.3, dur: 4.5, vol: 0.85 },
    // Guiding Thunder golden space-time barrier swallowing Red!
    { src: "sfx/v004_guiding_thunder.mp3", at: 31.8, dur: 5.0, vol: 0.84 },
    { src: "sfx/v004_guiding_thunder.mp3", at: 38.0, dur: 5.0, vol: 0.72 },
    // Warped Red sky detonation above storm clouds!
    { src: "sfx/v004_red_blast.mp3", at: 50.8, dur: 4.5, vol: 0.88 },
    // Blindfold off Six Eyes pulse
    { src: "sfx/v004_infinity_hum.mp3", at: 64.0, dur: 9.0, vol: 0.48, loop: true },
    // Rooftop shockwave blitz & Minato escape blink
    { src: "sfx/v004_red_blast.mp3", at: 82.2, dur: 4.2, vol: 0.82 },
    { src: "sfx/v004_raijin_blink.mp3", at: 86.1, dur: 1.8, vol: 0.85 },
  ],
  3: [
    // Twin Blue Kunai Purge (0..18s)
    { src: "sfx/v004_blue_vortex.mp3", at: 0.0, dur: 18.0, vol: 0.68, loop: true },
    // KCM Golden Plasma Overdrive ignition & Mach-14 dash!
    { src: "sfx/v004_kcm_ignite.mp3", at: 32.0, dur: 5.0, vol: 0.88 },
    { src: "sfx/v004_kcm_ignite.mp3", at: 38.0, dur: 5.0, vol: 0.74 },
    { src: "sfx/v004_raijin_blink.mp3", at: 44.0, dur: 1.8, vol: 0.78 },
    // 4-angle Odama Rasengan blitz pushing Gojo backward!
    { src: "sfx/v004_raijin_blink.mp3", at: 55.8, dur: 1.8, vol: 0.84 },
    { src: "sfx/v004_rasengan.mp3", at: 55.6, dur: 4.0, vol: 0.82 },
    { src: "sfx/v004_raijin_blink.mp3", at: 59.9, dur: 1.8, vol: 0.84 },
    { src: "sfx/v004_rasengan.mp3", at: 62.0, dur: 4.0, vol: 0.85 },
    { src: "sfx/v004_raijin_blink.mp3", at: 64.9, dur: 1.8, vol: 0.84 },
    // Tailed Beast Bomb charge & Hollow Purple merge buildup!
    { src: "sfx/v004_blue_vortex.mp3", at: 73.0, dur: 13.0, vol: 0.56, loop: true },
    { src: "sfx/v004_purple_clash.mp3", at: 86.0, dur: 10.0, vol: 0.58, loop: true },
  ],
  4: [
    // Hollow Purple Ignition & Fire!
    { src: "sfx/v004_purple_clash.mp3", at: 0.0, dur: 10.0, vol: 0.68, loop: true },
    { src: "sfx/v004_red_blast.mp3", at: 9.8, dur: 4.5, vol: 0.88 },
    // Tailed Beast Bomb Launch!
    { src: "sfx/v004_kcm_ignite.mp3", at: 16.5, dur: 5.0, vol: 0.84 },
    // Titanic 3.94 kt Plasma Collision + Thermal Meltdown (27..76s)
    { src: "sfx/v004_red_blast.mp3", at: 27.5, dur: 4.5, vol: 0.92 },
    { src: "sfx/v004_purple_clash.mp3", at: 28.0, dur: 48.0, vol: 0.72, loop: true },
    // Purple breakthrough shockwave & Minato's last-millisecond escape blink!
    { src: "sfx/v004_red_blast.mp3", at: 57.4, dur: 4.5, vol: 0.86 },
    { src: "sfx/v004_raijin_blink.mp3", at: 66.4, dur: 1.8, vol: 0.90 },
    // Stormy aftermath hum as Gojo rises ("I am the strongest.")
    { src: "sfx/v004_infinity_hum.mp3", at: 77.0, dur: 19.0, vol: 0.42, loop: true },
  ],
  5: [
    // Final 6-kunai gambit & point-blank blitz
    { src: "sfx/v004_kunai_throw.mp3", at: 5.5, dur: 2.5, vol: 0.76 },
    { src: "sfx/v004_raijin_blink.mp3", at: 11.4, dur: 1.8, vol: 0.88 },
    { src: "sfx/v004_rasengan.mp3", at: 12.5, dur: 4.0, vol: 0.78 },
    // Domain Expansion: Unlimited Void cosmic shatter & infinite hum!
    { src: "sfx/v004_domain_void.mp3", at: 29.6, dur: 6.5, vol: 0.92 },
    { src: "sfx/v004_infinity_hum.mp3", at: 35.0, dur: 27.5, vol: 0.46, loop: true },
    // Controlled 0.2s release & Domain dissolve back to quiet ruined town
    { src: "sfx/v004_domain_void.mp3", at: 62.2, dur: 4.0, vol: 0.62 },
  ],
};

const MUSIC_BY_ACT: Record<1 | 2 | 3 | 4 | 5, { src: string; baseVol: number; until?: number }> = {
  1: { src: "music/v004_battle_tension.mp3", baseVol: 0.28 },
  2: { src: "music/v004_battle_tension.mp3", baseVol: 0.30 },
  3: { src: "music/v004_battle_overdrive.mp3", baseVol: 0.32 },
  4: { src: "music/v004_battle_overdrive.mp3", baseVol: 0.34 },
  5: { src: "music/v004_void_aftermath.mp3", baseVol: 0.28, until: 91.2 }, // hands off cleanly to Outro sting at 91s!
};

export const V004Audio: React.FC<{ act: 1 | 2 | 3 | 4 | 5; duration: number }> = ({ act, duration }) => {
  const { fps } = useVideoConfig();
  const dialogues = DIALOGUE_CUES.filter((d) => d.act === act);
  const sfxList = SFX_BY_ACT[act];
  const music = MUSIC_BY_ACT[act];
  const musicEnd = music.until ?? duration;

  return (
    <>
      {/* 1. Continuous Ducked Instrumental Battle Music */}
      <Sequence from={0} durationInFrames={Math.round(musicEnd * fps)}>
        <Audio
          src={staticFile(music.src)}
          loop
          volume={(f) => {
            const t = f / fps;
            const speaking = isDialogueSpeaking(act, t);
            const fadeOut = act === 5 && t > 88.5 ? Math.max(0, 1 - (t - 88.5) / 2.5) : 1;
            const fadeIn = act === 1 && t < 1.2 ? t / 1.2 : 1;
            return (speaking ? music.baseVol * 0.46 : music.baseVol) * fadeIn * fadeOut;
          }}
        />
      </Sequence>

      {/* 2. Punchy Anime Combat SFX (cleanly ducked during character dialogue!) */}
      {sfxList.map((cue, idx) => (
        <Sequence
          key={`${act}-sfx-${idx}`}
          from={Math.max(0, Math.round(cue.at * fps))}
          durationInFrames={Math.max(1, Math.round(cue.dur * fps))}
        >
          <Audio
            src={staticFile(cue.src)}
            loop={Boolean(cue.loop)}
            volume={(localFrame) => {
              const t = cue.at + localFrame / fps;
              const lt = localFrame / fps;
              const speaking = isDialogueSpeaking(act, t);
              const envIn = lt < 0.12 ? lt / 0.12 : 1;
              const envOut = lt > cue.dur - 0.35 ? Math.max(0, (cue.dur - lt) / 0.35) : 1;
              return cue.vol * (speaking ? 0.36 : 1.0) * envIn * envOut;
            }}
          />
        </Sequence>
      ))}

      {/* 3. Gojo Satoru & Minato Namikaze Dual-Voice Dialogue (crisp 1.0 foreground!) */}
      {dialogues.map((d) => (
        <Sequence key={d.id} from={Math.max(0, Math.round(d.at * fps))}>
          <Audio src={staticFile(`voice/v004/${d.id}.mp3`)} volume={1.0} />
        </Sequence>
      ))}
    </>
  );
};
