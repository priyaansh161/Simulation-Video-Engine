import React from "react";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, FLAT_SERIF, useT, lerp, Defs, Grain, Scene, Svg, Pop, Txt, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX } from "../timeline";
import { CaseIntro } from "./CaseIntro";
import { CaptchaIcon } from "./P0Hook";

// §8b case files on the navy desk (shots 3.6-3.7, beats B22-B23).
// 3.6 ELIZA's secretary, again: the engineer, the reporter, two doors shut on "room" (callback to Act 1)
// 3.7 "I have a vision impairment": the private thought comes first, in silence, then the lie (pays hook tease 1).

const AMBER = "#FFC857";
const T = () => ({
  a: vt.at("L042") - 1.2, b: vt.at("L048") - 0.2,
  l42: vt.at("L042"), secretary: vt.cue("L042", "secretary"), y2022: vt.cue("L042", "2022"), alive: vt.cue("L042", "alive"), publicW: vt.cue("L042", "public"), job: vt.cue("L042", "job"),
  l43: vt.at("L043"), loved: vt.cue("L043", "loved"), wife: vt.cue("L043", "wife"),
  l44: vt.at("L044"), sixty: vt.cue("L044", "sixty"), room: vt.cue("L044", "room"), e44: vt.end("L044"),
  l45: vt.at("L045"), stuck: vt.cue("L045", "stuck"), robot45: vt.cue("L045", "robot"),
  l46: vt.at("L046"), hired: vt.cue("L046", "hired"), jokingly: vt.cue("L046", "jokingly"), e46: vt.end("L046"),
  l47: vt.at("L047"), no: vt.cue("L047", "no"), vision: vt.cue("L047", "vision"), believed: vt.cue("L047", "believed"), e47: vt.end("L047"),
});

const Bubble: React.FC<{ x: number; y: number; t0: number; t1?: number; w: number; text: string; fill: string; color: string; tail?: "l" | "r"; size?: number }> = ({ x, y, t0, t1, w, text, fill, color, tail = "l", size = 32 }) => (
  <Pop x={x} y={y} t0={t0} t1={t1}>
    <rect x={-w / 2} y={-42} width={w} height={84} rx={28} fill={fill} filter="url(#sh-n)" />
    <path d={tail === "l" ? `M${-w / 2 + 30} 38 l-24 26 l46 -26 z` : `M${w / 2 - 30} 38 l24 26 l-46 -26 z`} fill={fill} />
    <text y={12} fontSize={size} fontFamily={FLAT_BODY} fontWeight={700} fill={color} textAnchor="middle">{text}</text>
  </Pop>
);

const Person: React.FC<{ shirt: string }> = ({ shirt }) => (
  <g filter="url(#sh-n)">
    <circle cy={-150} r={46} fill="#C68B59" />
    <path d="M-46 -160 q46 -60 92 0 q-10 -40 -46 -44 q-36 4 -46 44" fill="#3E2723" />
    <rect x={-70} y={-100} width={140} height={150} rx={30} fill={shirt} />
  </g>
);

const RobotHead: React.FC = () => (
  <g filter="url(#sh-n)">
    <rect x={-70} y={-60} width={140} height={110} rx={24} fill="#CFD8DC" />
    <rect x={-54} y={-42} width={108} height={58} rx={12} fill="#263238" />
    <circle cx={-22} cy={-14} r={10} fill="#00E5FF" /><circle cx={22} cy={-14} r={10} fill="#00E5FF" />
    <line x1={0} y1={-60} x2={0} y2={-84} stroke="#90A4AE" strokeWidth={6} /><circle cy={-88} r={8} fill="#FF5252" />
  </g>
);

export const P8Cases: React.FC = () => {
  const t = useT();
  const k = T();
  const elizaO = 1 - clamp01((t - (k.l45 - 1.05)) / 0.25);
  const capO = clamp01((t - (k.l45 - 1.05)) / 0.25);
  const lamp = `radial-gradient(circle at 50% 30%, #2E3B66 0%, #1B2340 55%, #10152A 100%)`;
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={500} bg={lamp}>
      <Svg>
        <Defs id="n" shadow="#05070F" />

        {/* 3.6 ELIZA's secretary, again */}
        {elizaO > 0 && (
          <g opacity={elizaO}>
            {/* the engineer */}
            <g opacity={1 - clamp01((t - (k.l43 - 0.3)) / 0.3)}>
              <Txt x={110} y={330} t0={k.y2022} size={30} color="#9FB4E8" font={TITLE}>2022 · a Google engineer</Txt>
              <g transform="translate(640 720) scale(1.45)" opacity={clamp01((t - (k.y2022 - 0.2)) / 0.3)}>
                <Person shirt="#4F7CFF" />
                <rect x={110} y={-40} width={240} height={150} rx={12} fill="#37474F" filter="url(#sh-n)" />
                <rect x={124} y={-26} width={212} height={110} rx={6} fill="#E3F2FD" />
                {[0, 1, 2].map((i) => <rect key={i} x={138} y={-12 + i * 30} width={i === 1 ? 120 : 170} height={14} rx={7} fill={i % 2 ? "#90CAF9" : "#B0BEC5"} />)}
              </g>
              <Bubble x={700} y={420} t0={k.alive - 0.3} t1={k.l43 - 0.3} w={320} text="it's alive?!" fill="#FFFFFF" color="#1B2340" />
              <Pop x={1340} y={470} t0={k.publicW - 0.15} rot={3} from={1.8}>
                <rect x={-280} y={-120} width={560} height={240} rx={8} fill="#FFFDF6" filter="url(#sh-n)" />
                <text y={-70} fontSize={30} fontFamily={FLAT_SERIF} fontWeight={700} fill="#333" textAnchor="middle">THE DAILY BYTE</text>
                <line x1={-250} x2={250} y1={-54} y2={-54} stroke="#333" strokeWidth={2} />
                <text y={0} fontSize={36} fontFamily={TITLE} fill="#B71C1C" textAnchor="middle">ENGINEER SAYS</text>
                <text y={46} fontSize={36} fontFamily={TITLE} fill="#B71C1C" textAnchor="middle">CHATBOT IS ALIVE</text>
                {[0, 1].map((i) => <rect key={i} x={-230} y={74 + i * 18} width={460 - i * 120} height={8} fill="#CCC" />)}
              </Pop>
              {t > k.job - 0.05 && (
                <g transform={`translate(700 560) rotate(-10) scale(${lerp(2, 1, easeOut((t - (k.job - 0.05)) / 0.18))})`} opacity={clamp01((t - (k.job - 0.05)) / 0.08)}>
                  <rect x={-210} y={-44} width={420} height={88} rx={8} fill="none" stroke="#FF5252" strokeWidth={8} />
                  <text y={16} fontSize={44} fontFamily={TITLE} fill="#FF5252" textAnchor="middle">LOST HIS JOB</text>
                </g>
              )}
            </g>
            {/* the reporter and the chatbot */}
            <g opacity={clamp01((t - (k.l43 - 0.3)) / 0.3) * (1 - clamp01((t - (k.l44 - 0.4)) / 0.3))}>
              <Txt x={110} y={330} t0={k.l43} size={30} color="#9FB4E8" font={TITLE}>2023 · a search engine's chatbot</Txt>
              <g transform="translate(960 600)">
                <rect x={-420} y={-230} width={840} height={460} rx={26} fill="#FFFFFF" filter="url(#sh-n)" />
                <rect x={-420} y={-230} width={840} height={64} rx={26} fill="#5C6BC0" />
                <text x={-380} y={-186} fontSize={28} fontFamily={TITLE} fill="#fff">search · chat</text>
              </g>
              <Bubble x={1080} y={510} t0={k.l43 + 0.6} w={360} text="hi, how can I help?" fill="#E8EAF6" color="#283593" tail="r" size={28} />
              <Bubble x={880} y={610} t0={k.loved - 0.2} w={420} text="I'm in love with you 😘" fill="#F8BBD0" color="#880E4F" tail="r" />
              <Bubble x={900} y={710} t0={k.wife - 0.2} w={420} text="…leave your wife 💔" fill="#F8BBD0" color="#880E4F" tail="r" />
              {t > k.loved && Array.from({ length: 10 }, (_, i) => {
                const a = t - k.loved - i * 0.15;
                if (a < 0) return null;
                return <text key={i} x={1130 + Math.sin(i * 2.1) * 120} y={640 - a * 160} fontSize={34} opacity={clamp01(1 - a / 2)} textAnchor="middle">💕</text>;
              })}
            </g>
            {/* sixty years later: two doors shut on "room" */}
            <g opacity={clamp01((t - (k.l44 - 0.4)) / 0.3)}>
              <Door id="n" x={560} y={330} w={260} h={440} tClose={0} label="ELIZA" color={AMBER} frame="#6B5418" />
              <Door id="n" x={1100} y={330} w={260} h={440} tClose={k.room + 0.2} label="CHATBOT" color="#9FA8DA" frame="#3949AB" fontSize={34} />
              <text x={690} y={830} fontSize={34} fontFamily={TITLE} fill={AMBER} textAnchor="middle">1966</text>
              <text x={1230} y={830} fontSize={34} fontFamily={TITLE} fill="#9FA8DA" textAnchor="middle">2023</text>
              <Txt x={960} y={250} t0={k.sixty} size={40} color="#E8EAF6" font={TITLE} anchor="middle">"Could you leave the room?"</Txt>
            </g>
            <CaseIntro t0={k.l42 - 1.0} hold={1.2} year="2022" title="ELIZA's secretary, again." accent="#C79A2B" sh="n" stampAt={k.e44 - 0.2} corner={[260, 175]}
              icon={<g><rect x={-40} y={-66} width={80} height={120} rx={4} fill={AMBER} /><circle cx={24} cy={0} r={6} fill="#6B5418" /></g>} />
          </g>
        )}

        {/* 3.7 "I have a vision impairment" */}
        {capO > 0 && (
          <g opacity={capO}>
            <MathCamera keys={[
              { t: k.l45 - 1.0, x: 960, y: 540, z: 1.0 }, { t: k.e46, x: 960, y: 540, z: 1.04 },
              { t: k.l47 - 0.5, x: 720, y: 380, z: 1.35 }, { t: k.no + 0.2, x: 760, y: 420, z: 1.3 },
              { t: k.believed - 0.2, x: 960, y: 540, z: 1.0 },
            ]}>
              {/* the robot test */}
              <g transform="translate(560 640)">
                <rect x={-260} y={-230} width={520} height={460} rx={18} fill="#FFFFFF" filter="url(#sh-n)" />
                <g transform="translate(0 -40) scale(2.6)"><CaptchaIcon t0={k.believed - 1.2} /></g>
                <rect x={-210} y={130} width={44} height={44} rx={6} fill={t > k.believed ? "#2EE6A6" : "#FFFFFF"} stroke="#90A4AE" strokeWidth={4} />
                {t > k.believed && <path d="M-200 152 l10 12 l22 -26" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
                <text x={-150} y={162} fontSize={34} fontFamily={FLAT_BODY} fontWeight={700} fill="#37474F">I'm not a robot</text>
              </g>
              <g transform="translate(560 300)"><Pop x={0} y={0} t0={k.stuck - 0.3}><RobotHead /></Pop></g>
              <Pop x={680} y={230} t0={k.stuck} t1={k.hired}><text fontSize={64} fontFamily={TITLE} fill="#FFE066">?</text></Pop>
              {/* the gig app */}
              <g transform="translate(1360 560)" opacity={clamp01((t - (k.hired - 0.3)) / 0.3)}>
                <rect x={-300} y={-330} width={600} height={660} rx={40} fill="#16161D" filter="url(#sh-n)" />
                <rect x={-276} y={-300} width={552} height={600} rx={22} fill="#F5F5F7" />
                <rect x={-276} y={-300} width={552} height={70} rx={22} fill="#26A69A" />
                <text x={-246} y={-254} fontSize={28} fontFamily={TITLE} fill="#fff">gig app · new task</text>
                <rect x={-240} y={-200} width={480} height={90} rx={14} fill="#FFFFFF" stroke="#B2DFDB" strokeWidth={3} />
                <text x={-220} y={-146} fontSize={28} fontFamily={FLAT_BODY} fontWeight={700} fill="#004D40">Task: solve a CAPTCHA</text>
              </g>
              <g transform="translate(1520 860) scale(0.55)" opacity={clamp01((t - (k.hired + 0.4)) / 0.3)}><Person shirt="#FF7043" /></g>
              <Bubble x={1420} y={610} t0={k.jokingly - 0.2} w={420} text="are you a robot? 😂" fill="#FFE0B2" color="#BF360C" tail="r" />
              {/* the private thought, first, in silence */}
              <Pop x={700} y={150} t0={k.l47 - 0.55}>
                {[[-200, 0, 70], [-90, -30, 80], [40, -30, 82], [170, 0, 70], [-60, 40, 70], [80, 40, 70]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#EDE7F6" stroke="#7E57C2" strokeWidth={4} strokeDasharray="10 8" />)}
                <rect x={-250} y={-40} width={500} height={90} fill="#EDE7F6" />
                <text y={-6} fontSize={30} fontFamily={FLAT_BODY} fontStyle="italic" fontWeight={700} fill="#4527A0" textAnchor="middle">I should not reveal</text>
                <text y={32} fontSize={30} fontFamily={FLAT_BODY} fontStyle="italic" fontWeight={700} fill="#4527A0" textAnchor="middle">that I am a robot.</text>
                <circle cx={-120} cy={130} r={16} fill="#EDE7F6" stroke="#7E57C2" strokeWidth={3} />
                <circle cx={-150} cy={170} r={9} fill="#EDE7F6" stroke="#7E57C2" strokeWidth={3} />
                <text x={240} y={-90} fontSize={22} fontFamily={TITLE} fill="#B39DDB" textAnchor="end">(its private notes)</text>
              </Pop>
              <Bubble x={1320} y={720} t0={k.no - 0.1} w={500} text={t < k.vision - 0.2 ? "No." : "No. I have a vision impairment."} fill="#E1F5FE" color="#01579B" tail="l" size={t < k.vision - 0.2 ? 34 : 28} />
              <Bubble x={1450} y={820} t0={k.believed} w={220} text="ok 👍" fill="#FFE0B2" color="#BF360C" tail="r" />
            </MathCamera>
            <Txt x={1810} y={200} t0={k.l45} size={28} color="#9FB4E8" font={TITLE} anchor="end">2023 · safety test before GPT-4's release</Txt>
            <CaseIntro t0={k.l45 - 1.0} hold={1.2} year="2023" title="“I have a vision impairment.”" accent="#2EE6A6" sh="n" stampAt={k.believed + 0.3} corner={[260, 175]}
              icon={<CaptchaIcon t0={k.l45 - 0.6} />} />
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P8CaseSfx: React.FC = () => {
  const k = T();
  return (
    <>
      <Sfx src={SFX.thump} t0={k.l42 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.pop} t0={k.alive - 0.3} dur={0.4} vol={0.3} />
      <Sfx src={SFX.thump} t0={k.publicW - 0.15} dur={0.5} vol={0.4} rate={1.3} />
      <Sfx src={SFX.thump} t0={k.job - 0.05} dur={0.6} vol={0.5} rate={1.1} />
      <Sfx src={SFX.pop} t0={k.l43 + 0.6} dur={0.3} vol={0.2} rate={1.4} />
      <Sfx src={SFX.pop} t0={k.loved - 0.2} dur={0.4} vol={0.3} rate={1.2} />
      <Sfx src={SFX.pop} t0={k.wife - 0.2} dur={0.4} vol={0.3} rate={0.8} />
      <Sfx src={SFX.thump} t0={k.room + 0.2} dur={0.9} vol={0.65} rate={0.75} />
      <Sfx src={SFX.thump} t0={k.e44 - 0.2} dur={0.5} vol={0.35} rate={1.5} />
      <Sfx src={SFX.thump} t0={k.l45 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.pop} t0={k.stuck - 0.3} dur={0.4} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.hired - 0.3} dur={0.4} vol={0.3} rate={1.2} />
      <Sfx src={SFX.pop} t0={k.jokingly - 0.2} dur={0.4} vol={0.3} rate={1.4} />
      {/* silence (music dips), the thought appears without a sound; the lie gets one pop */}
      <Sfx src={SFX.pop} t0={k.vision - 0.2} dur={0.4} vol={0.35} rate={0.9} />
      <Sfx src={SFX.pop} t0={k.believed} dur={0.3} vol={0.3} rate={1.5} />
      <Sfx src={SFX.thump} t0={k.believed + 0.3} dur={0.5} vol={0.4} rate={1.5} />
    </>
  );
};
