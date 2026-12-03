// MINIMALIST DUAL-POV HUD FOR AWKWARD SCALE 04 (Gojo Satoru vs. Minato Namikaze):
//   - Switches cleanly between Gojo Satoru POV (Cursed Energy: ∞ + Limitless State)
//     and Minato Namikaze POV (Dynamic Chakra Bar surging on KCM + Active Flying Raijin Seals)
//   - Only 2-3 clean metrics per fighter so the fight choreography owns the screen!
//   - NO burned-in subtitles, ZERO "Act N" labels, bottom 150 px kept completely clear.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, glow } from "../../theme";
import { COMBAT_MATRIX_ROWS, fmtUsd, type V004HudSnapshot } from "./data";

export const V004Hud: React.FC<{ snap: V004HudSnapshot; opacity?: number }> = ({ snap, opacity = 1 }) => {
  const isGojo = snap.pov === "gojo";
  const isMinato = snap.pov === "minato";
  const kcm = Boolean(snap.minatoKcm);
  const voidLocked = Boolean(snap.minatoVoidLocked);

  const accent = isGojo
    ? "#63ecff"
    : voidLocked
      ? "#df80ff"
      : kcm
        ? "#ffb71c"
        : "#ffd23f";

  const chakraPct = snap.minatoChakraPct ?? 100;
  // Normal chakra fills 0..100%; KCM overdrive surges visually past 100% into golden overdrive bar!
  const chakraBarFill = kcm ? Math.min(100, 35 + (chakraPct / 480) * 65) : Math.min(100, Math.max(0, chakraPct));

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {/* Brief blink / POV switch flash overlay */}
      {(snap.flash ?? 0) > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: snap.flashColor ?? "#ffffff",
            opacity: Math.min(0.75, (snap.flash ?? 0) * 0.65),
          }}
        />
      )}

      {/* Subtle POV color-coded corner vignette so viewer INSTANTLY feels whose eyes they're in! */}
      {snap.pov !== "wide" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            boxShadow: isGojo
              ? "inset 0 0 110px rgba(99, 236, 255, 0.16)"
              : kcm
                ? "inset 0 0 130px rgba(255, 183, 28, 0.28)"
                : voidLocked
                  ? "inset 0 0 160px rgba(176, 54, 255, 0.35)"
                  : "inset 0 0 95px rgba(255, 210, 63, 0.14)",
          }}
        />
      )}

      {/* TOP-LEFT: ACTIVE FIGHTER POV + PRIMARY POWER METRIC (CURSED ENERGY ∞ or CHAKRA BAR) */}
      {snap.pov !== "wide" && (
        <div
          style={{
            position: "absolute",
            top: 38,
            left: 44,
            minWidth: 330,
            background: "rgba(6, 12, 24, 0.72)",
            border: `2px solid ${accent}88`,
            borderRadius: 16,
            padding: "14px 20px",
            backdropFilter: "blur(6px)",
            boxShadow: `0 0 26px ${accent}28`,
          }}
        >
          {/* Fighter Identity Pill */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 16, letterSpacing: 2.2, color: accent }}>
              {isGojo ? "GOJO SATORU · POV" : "MINATO NAMIKAZE · POV"}
            </span>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 99,
                background: accent,
                boxShadow: glow(accent, 0.9),
              }}
            />
          </div>

          {isGojo ? (
            <div>
              <div style={{ fontFamily: FONT.mono, fontSize: 12, letterSpacing: 2, color: C.textDim }}>
                CURSED ENERGY · SIX EYES
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 2 }}>
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 900,
                    fontSize: 54,
                    lineHeight: 0.95,
                    color: "#ffffff",
                    textShadow: glow("#63ecff", 0.9),
                  }}
                >
                  {snap.gojoEnergy ?? "∞"}
                </span>
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#9cf2ff",
                    letterSpacing: 1.2,
                  }}
                >
                  {snap.gojoState ?? "INFINITY: ACTIVE"}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: FONT.mono, fontSize: 12, letterSpacing: 2, color: C.textDim }}>
                  {voidLocked ? "COGNITIVE LOAD" : kcm ? "CHAKRA · KURAMA LINK" : "CHAKRA RESERVES"}
                </span>
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 800,
                    fontSize: 22,
                    color: voidLocked ? "#f0abfc" : kcm ? "#fff08a" : "#ffffff",
                    textShadow: glow(accent, 0.7),
                  }}
                >
                  {voidLocked ? "LOCKED (∞)" : `${Math.round(chakraPct)}%`}
                </span>
              </div>
              {/* Live Chakra Drain / KCM Overdrive Bar */}
              <div
                style={{
                  marginTop: 8,
                  height: 10,
                  borderRadius: 99,
                  background: "rgba(255,255,255,0.12)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${voidLocked ? 100 : chakraBarFill}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: voidLocked
                      ? "linear-gradient(90deg, #a855f7, #ffffff)"
                      : kcm
                        ? "linear-gradient(90deg, #ff6a00, #ffb71c, #fff7b8)"
                        : "linear-gradient(90deg, #38bdf8, #ffd23f)",
                    boxShadow: glow(accent, 0.8),
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT.mono,
                  fontWeight: 700,
                  fontSize: 14,
                  color: kcm ? "#ffd23f" : "#bae6fd",
                  letterSpacing: 1.2,
                }}
              >
                {snap.minatoState ?? "FLYING RAIJIN: READY"}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOP-RIGHT: COMPACT PUBLIC INFRASTRUCTURE DAMAGE COUNTER */}
      {snap.damageUsd > 0 && (
        <div
          style={{
            position: "absolute",
            top: 38,
            right: 44,
            background: "rgba(6, 12, 24, 0.68)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            borderRadius: 14,
            padding: "10px 18px",
            textAlign: "right",
            backdropFilter: "blur(6px)",
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: 2, color: C.textDim }}>
            CITY INFRASTRUCTURE DAMAGE
          </div>
          <div
            style={{
              fontFamily: FONT.mono,
              fontWeight: 800,
              fontSize: 28,
              color: snap.damageUsd >= 1e9 ? "#ff8a5b" : "#ffffff",
              marginTop: 2,
            }}
          >
            {fmtUsd(snap.damageUsd)}
          </div>
        </div>
      )}

      {/* OPTIONAL BRIEF TECHNIQUE STAMP (top-center, crisp kinetic badge on major moves!) */}
      {snap.techniqueCallout && (
        <div
          style={{
            position: "absolute",
            top: 42,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(6, 12, 24, 0.78)",
            border: `2px solid ${snap.techniqueCallout.color}`,
            borderRadius: 99,
            padding: "8px 24px",
            boxShadow: `0 0 28px ${snap.techniqueCallout.color}55`,
          }}
        >
          <span
            style={{
              fontFamily: FONT.body,
              fontWeight: 900,
              fontSize: 18,
              letterSpacing: 3.5,
              color: "#ffffff",
              textShadow: glow(snap.techniqueCallout.color, 0.8),
            }}
          >
            {snap.techniqueCallout.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Final Simulation Combat Matrix & Verdict Card (shown at the end of Act 5 before Outro). */
export const CombatMatrixCard: React.FC<{ progress: number }> = ({ progress }) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `rgba(4, 9, 20, ${0.78 * p})`,
        opacity: p,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 1160,
          background: "rgba(9, 16, 32, 0.92)",
          border: "2px solid rgba(99, 236, 255, 0.45)",
          borderRadius: 24,
          padding: "32px 42px",
          boxShadow: "0 0 60px rgba(99, 236, 255, 0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <div style={{ fontFamily: FONT.mono, fontSize: 14, letterSpacing: 3, color: C.cyan }}>
              AWKWARD SCALE · SIMULATION VERDICT
            </div>
            <div style={{ fontFamily: FONT.body, fontWeight: 900, fontSize: 36, color: "#ffffff", marginTop: 4 }}>
              GOJO SATORU vs. MINATO NAMIKAZE
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, letterSpacing: 2, color: C.textDim }}>
              SIMULATED WINNER
            </div>
            <div
              style={{
                fontFamily: FONT.body,
                fontWeight: 900,
                fontSize: 27,
                whiteSpace: "nowrap",
                color: "#63ecff",
                textShadow: glow("#63ecff", 0.7),
              }}
            >
              GOJO SATORU · 78% WIN RATE
            </div>
          </div>
        </div>

        {/* 8-category visual comparison grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 36px" }}>
          {COMBAT_MATRIX_ROWS.map((row) => (
            <div key={row.label}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontSize: 13, marginBottom: 5 }}>
                <span style={{ color: "#63ecff", fontWeight: 700 }}>{row.gojo.toFixed(1)}</span>
                <span style={{ color: C.textDim, letterSpacing: 1.5 }}>{row.label}</span>
                <span style={{ color: "#ffd23f", fontWeight: 700 }}>{row.minato.toFixed(1)}</span>
              </div>
              <div style={{ display: "flex", gap: 6, height: 10 }}>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden", display: "flex", justifyContent: "flex-end" }}>
                  <div style={{ width: `${row.gojo * 10 * p}%`, background: "linear-gradient(90deg, #2563eb, #63ecff)", borderRadius: 6 }} />
                </div>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${row.minato * 10 * p}%`, background: "linear-gradient(90deg, #ffd23f, #ff6a00)", borderRadius: 6 }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Summary Strip */}
        <div
          style={{
            marginTop: 26,
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.14)",
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FONT.mono,
            fontSize: 16,
          }}
        >
          <span style={{ color: "#63ecff", fontWeight: 800 }}>GOJO MATRIX: 95.0 / 100</span>
          <span style={{ color: "#ffd23f", fontWeight: 800 }}>MINATO MATRIX: 83.2 / 100</span>
          <span style={{ color: "#ff8a5b", fontWeight: 800 }}>PEAK CLASH: 3.94 kt TNT</span>
          <span style={{ color: "#ffffff", fontWeight: 800 }}>CITY DAMAGE: $18.4 BILLION</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
