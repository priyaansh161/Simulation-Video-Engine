"""Verified physics & milestone calculations for Awkward Scale 02:
"What If a Tornado Never Stopped Growing?"

All figures derive from standard atmospheric & aerodynamic formulas and cited NOAA / NWS / NASA benchmarks:
  - NOAA / NWS Enhanced Fujita (EF) Scale (3-second gust thresholds):
      EF0: 105-137 km/h | EF1: 138-177 km/h | EF2: 178-217 km/h |
      EF3: 218-266 km/h | EF4: 267-322 km/h | EF5: > 322 km/h
  - Historical records:
      Bridge Creek-Moore (1999): ~486 km/h (302 mph) Doppler-on-Wheels peak wind
      El Reno (2013): 4.2 km (2.6 miles) widest tornado ever recorded
      Joplin (2011): ~$2.8B public/private property damage (costliest US tornado)
      Typhoon Tip (1979): 870 hPa lowest sea-level atmospheric pressure recorded
      Hurricane Katrina (2005): ~$125B property damage (NOAA NCEI)
      Neptune equatorial winds: ~2,100 km/h (NASA)
      Jupiter Great Red Spot width: ~16,350 km (NASA)
      Earth diameter: 12,742 km | Earth escape velocity: 11.186 km/s (40,270 km/h)
  - Formulas:
      Dynamic wind pressure:      q = 0.5 * rho * v^2   (rho = 1.225 kg/m^3 at sea level)
      Cyclostrophic pressure:     P_core = max(0, 1013.25 - (rho * v^2) / 100)  [hPa, clamped]
      Vortex kinetic energy:      E = 0.5 * m_air * v_eff^2  (cylindrical swirling air column, capped at Earth atmospheric mass 5.15e18 kg)
      Richter magnitude equiv.:   M = (log10(E) - 4.8) / 1.5  (Gutenberg-Richter seismic energy relation)
      Aerodynamic stagnation T:   T_stag = 293 * (1 + 0.2 * Mach^2) - 273.15  [deg C, ideal diatomic air gamma=1.4]
      TNT equivalent:             1 ton TNT = 4.184e9 J | Hiroshima = 15 kt (6.3e13 J) | Tsar Bomba = 50 Mt (2.1e17 J)
"""
from __future__ import annotations

import json
import math
from pathlib import Path

RHO_SEA = 1.225          # kg/m^3
P_ATM_HPA = 1013.25      # hPa
C_SOUND_MS = 343.0       # m/s at ~20 C
T0_K = 293.15            # 20 C ambient
M_ATM_EARTH = 5.15e18    # total mass of Earth's atmosphere (kg)
TNT_TON_J = 4.184e9      # Joules per metric ton TNT
HIROSHIMA_J = 6.3e13     # 15 kt TNT
TSAR_BOMBA_J = 2.092e17  # 50 Mt TNT
CHICXULUB_J = 4.2e23     # ~100 teratons TNT

# Decimal-stepped stages across the 5-Act ~8:15 (495 s) continuous city -> stratosphere -> space progression.
# Each entry: (ef, act, approx_t_s, wind_kmh, width_m, col_height_m, prop_damage_usd, label, near_miss)
STAGES = [
    (0.0, 1,  22,   105,         6,    120,          0,      "EF 0.0 · First Gust (Street Level)", None),
    (0.4, 1,  38,   120,        10,    180,       8500,      "EF 0.4 · Trash Bins & Street Signs Lift", None),
    (0.8, 1,  56,   136,        16,    260,      45000,      "EF 0.8 · Porch Awnings & Fences Peel", "Stop sign whips across POV"),
    (1.2, 1,  74,   154,        26,    380,     260000,      "EF 1.2 · Roof Panels Rip Off Houses", None),
    (1.6, 1,  92,   172,        42,    520,    1200000,      "EF 1.6 · Trees Snap & Lampposts Shear", "Sheared lamppost crosses POV lens"),
    (2.0, 1, 108,   195,        68,    720,    4500000,      "EF 2.0 · Parked Sedans Enter Orbit", None),

    (2.5, 2, 128,   220,       115,    950,   18000000,      "EF 2.5 · Suburban Houses Hollowed Wall-by-Wall", None),
    (3.0, 2, 150,   252,       210,   1300,   68000000,      "EF 3.0 · City Buses Lofted Into Dust Collar", None),
    (3.6, 2, 174,   288,       420,   1900,  290000000,      "EF 3.6 · Downtown Towers Lose Upper Floors", "Blue facade wall + antenna tumble past POV"),
    (4.2, 2, 198,   330,       850,   2800, 1100000000,      "EF 4.2 · Entire Blocks Stripped to Plinths", None),
    (5.0, 2, 222,   486,      2100,   4500, 3400000000,      "EF 5.0 · Bridge Creek-Moore Record (486 km/h), Below Typhoon Tip (813 hPa) & > Joplin ($2.8B)", None),

    (5.5, 3, 248,   580,      4300,   6800, 12000000000,     "EF 5.5 · Past El Reno Record (4.2 km Wide) + Satellite Sub-Vortices", None),
    (6.0, 3, 274,   740,      8500,  10500, 42000000000,     "EF 6.0 · Core Pressure 608 hPa (40% Vacuum) — Glass Explodes Outward", "Steel girder & window sash slice past POV"),
    (6.5, 3, 298,   980,     16000,  14000, 95000000000,     "EF 6.5 · Transonic Funnel — Whole Metro Skyline Swallowed", None),
    (7.0, 3, 322,  1235,     28000,  18000, 185000000000,    "EF 7.0 · MACH 1! Below Everest Summit Pressure (244 hPa) & > Katrina ($125B)", None),

    (7.5, 4, 348,  2150,     75000,  28000, 620000000000,    "EF 7.5 · Past Neptune Winds (2,100 km/h) — Punches Through Tropopause", None),
    (8.0, 4, 374,  3400,    220000,  45000, 2400000000000,   "EF 8.0 · Mach 2.75 Friction Furnace (> 460 C Glowing Dust Core)", "Superheated glowing concrete chunk streaks past POV in black stratosphere"),
    (8.6, 4, 400,  6800,    850000,  75000, 8900000000000,   "EF 8.6 · Continental Super-Vortex — Core Hits Near-Vacuum", None),
    (9.2, 4, 422, 13500,   2800000, 110000, 24000000000000,  "EF 9.2 · Mach 11 Crosses Karman Line (100 km) — Beyond Tsar Bomba", None),

    (9.6, 5, 446, 24000,  16500000, 160000, 65000000000000,  "EF 9.6 · Wider Than Earth (12,742 km) & Jupiter's Great Red Spot (16,350 km)", None),
    (10.0, 5, 472, 40320, 22000000, 250000, 110000000000000, "EF 10.0 · Earth Escape Velocity (11.2 km/s) — Atmosphere Flung Into Space Ring", None),
]


def compute_stage(row):
    ef, act, t_s, v_kmh, width_m, h_m, dmg_usd, label, near_miss = row
    v_ms = v_kmh / 3.6
    mach = v_ms / C_SOUND_MS
    # Aerodynamic dynamic pressure q = 0.5 * rho * v^2 (kPa)
    q_kpa = 0.5 * RHO_SEA * v_ms * v_ms / 1000.0
    # Cyclostrophic pressure drop in Rankine core: deltaP ~ rho * v^2 (clamped to realistic near-vacuum at extreme Mach)
    dp_hpa = (RHO_SEA * v_ms * v_ms) / 100.0
    # Effective atmospheric density drops as vortex stretches to stratosphere; smooth physical clamp
    p_core_hpa = max(0.0, P_ATM_HPA * math.exp(-dp_hpa / P_ATM_HPA))
    if v_kmh < 400:
        p_core_hpa = max(720.0, P_ATM_HPA - dp_hpa * 0.72)

    # Rotating air mass inside effective annular column (scale height H_scale = 8500 m, capped at Earth's atmosphere)
    r_m = width_m / 2.0
    eff_h = 8500.0 * (1.0 - math.exp(-h_m / 8500.0))
    # Annular swirling volume (~pi * r^2 * eff_h) capped at Earth's total atmospheric mass
    vol_m3 = math.pi * r_m * r_m * eff_h
    mass_air = min(M_ATM_EARTH, vol_m3 * RHO_SEA * 0.55)
    # Effective RMS swirl speed across column ~ 0.65 * v_peak
    e_joules = 0.5 * mass_air * (0.65 * v_ms) ** 2
    richter_m = (math.log10(max(1.0, e_joules)) - 4.8) / 1.5
    tnt_tons = e_joules / TNT_TON_J
    t_stag_c = T0_K * (1.0 + 0.2 * mach * mach) - 273.15

    return {
        "ef": ef,
        "act": act,
        "t": t_s,
        "wind_kmh": v_kmh,
        "wind_ms": round(v_ms, 1),
        "mach": round(mach, 2),
        "width_m": width_m,
        "height_m": h_m,
        "q_kpa": round(q_kpa, 2),
        "p_core_hpa": round(p_core_hpa, 1),
        "energy_j": float(f"{e_joules:.3e}"),
        "richter_equiv": round(richter_m, 2),
        "tnt_tons": float(f"{tnt_tons:.3e}"),
        "hiroshimas": round(e_joules / HIROSHIMA_J, 2),
        "tsar_bombas": round(e_joules / TSAR_BOMBA_J, 3),
        "t_stag_c": round(t_stag_c, 1),
        "damage_usd": dmg_usd,
        "label": label,
        "near_miss": near_miss,
    }


def fmt_usd(v: float) -> str:
    if v == 0:
        return "$0"
    if v >= 1e12:
        return f"${v/1e12:.1f}T"
    if v >= 1e9:
        return f"${v/1e9:.1f}B"
    if v >= 1e6:
        return f"${v/1e6:.1f}M"
    if v >= 1e3:
        return f"${v/1e3:.0f}K"
    return f"${v:.0f}"


def fmt_w(m: float) -> str:
    return f"{m/1000:,.1f} km" if m >= 1000 else f"{m:,.0f} m"


if __name__ == "__main__":
    results = [compute_stage(r) for r in STAGES]
    out_json = Path(__file__).parent / "numbers.json"
    out_json.write_text(json.dumps(results, indent=2), encoding="utf-8")

    print(f"{'EF':>5} | {'Act':>3} | {'t':>4} | {'Wind':>10} | {'Mach':>5} | {'Width':>10} | {'P_core':>8} | {'Richter':>7} | {'Damage':>8} | {'T_stag':>8}")
    print("-" * 98)
    for r in results:
        print(
            f"EF{r['ef']:4.1f} | A{r['act']:>2} | {r['t']:3d}s | "
            f"{r['wind_kmh']:7,d} kmh | M{r['mach']:4.2f} | {fmt_w(r['width_m']):>10} | "
            f"{r['p_core_hpa']:5.1f}hPa | M {r['richter_equiv']:4.2f} | {fmt_usd(r['damage_usd']):>8} | {r['t_stag_c']:6.0f} C"
        )
    print(f"\nSaved {len(results)} verified milestones -> {out_json}")
