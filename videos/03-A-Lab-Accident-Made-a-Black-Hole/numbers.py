"""Verified Schwarzschild black hole physics & milestone calculations for Awkward Scale 03:
"What If a Coin-Sized Black Hole Appeared on Your Street? (1 Coin to the Solar System)"

All figures derive from standard General Relativity, Hawking thermodynamics, Shakura-Sunyaev
accretion heating, Roche tidal disruption, and USGS Gutenberg-Richter relations:
  - Constants (CODATA / IAU):
      G = 6.67430e-11 m^3 kg^-1 s^-2 | c = 299,792,458 m/s
      hbar = 1.054571817e-34 J*s    | k_B = 1.380649e-23 J/K
      sigma = 5.670374419e-8 W m^-2 K^-4 | g_0 = 9.80665 m/s^2
      M_earth = 5.9722e24 kg (R_earth = 6,371 km, U_earth = 2.24e32 J)
      M_moon  = 7.342e22 kg | M_jupiter = 1.898e27 kg | M_sun = 1.9885e30 kg (R_sun = 696,340 km)
      1 AU = 1.495978707e11 m
  - Schwarzschild radius & event horizon diameter:
      r_s = 2 * G * M / c^2       | d_s = 2 * r_s
  - Gravitational pull & tidal gravity gradient across Fred (h = 1.75 m):
      g(r) = G * M / (r^2 * g_0)  [Earth Gs]
      Delta_g = 2 * G * M * 1.75 / (r^3 * g_0)  [Earth Gs head-to-toe]
  - Hawking radiation vs. relativistic mass absorption:
      T_H = hbar * c^3 / (8 * pi * G * M * k_B)
      P_H = hbar * c^6 / (15360 * pi * G^2 * M^2)
      dM_Hawk/dt = P_H / c^2
      Relativistic capture cross-section: sigma_cap = (27/4) * pi * r_s^2
      dM_geo/dt = sigma_cap * rho * c
      Crossover where capture beats Hawking evaporation:
        - In solid rock/concrete (rho = 2,700 kg/m^3): M_crit ~ 1.03e14 kg
        - In sea-level air (rho = 1.225 kg/m^3):       M_crit ~ 7.07e14 kg
  - Coin benchmarks (Reserve Bank of India specifications):
      Indian 5-rupee coin mass ~ 6.0 g (or 5.0 g historic coin):
        If M = 5 g, t_evap = 1.05e-23 s, E = M*c^2 = 4.49e14 J (~107 kt TNT ~ 7.1 Hiroshimas)
      Indian 1-rupee coin diameter = 21.93 mm (~22.0 mm) | 5-rupee coin = 23.0 mm:
        M(d_s = 17.74 mm) = 1.00 M_earth (5.972e24 kg)
        M(d_s = 22.0 mm)  = 1.24 M_earth (7.406e24 kg) -> Roche limit for Earth = 16,701 km (> 2.6 * R_earth)
  - Accretion disk friction heating (Shakura-Sunyaev radiative equilibrium):
      T_acc = (T_ambient^4 + 3 * G * M * M_dot / (8 * pi * sigma * R_ring^3))^(1/4) - 273.15 [deg C]
  - Gutenberg-Richter seismic energy equivalent:
      M_w = (log10(E_J) - 4.8) / 1.5
  - Public property & infrastructure damage ($0 -> $110T):
      Tracks public property & built infrastructure ONLY (World Bank / McKinsey ~$110T global stock). Zero casualties.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

G = 6.67430e-11
C = 299792458.0
HBAR = 1.054571817e-34
KB = 1.380649e-23
SIGMA_SB = 5.670374419e-8
G0 = 9.80665

RHO_AIR = 1.225
RHO_ROCK = 2700.0
RHO_EARTH = 5514.0

M_EARTH = 5.9722e24
R_EARTH = 6.371e6
M_MOON = 7.342e22
M_JUP = 1.898e27
M_SUN = 1.9885e30
R_SUN = 6.9634e8
AU = 1.495978707e11

TNT_TON_J = 4.184e9
HIROSHIMA_J = 6.3e13
TSAR_BOMBA_J = 2.092e17
CHICXULUB_J = 4.2e23
T_AMBIENT_K = 298.15  # 25 C Indian morning avenue


def schwarzschild_radius(mass_kg: float) -> float:
    return 2.0 * G * mass_kg / (C * C)


def hawking_stats(mass_kg: float) -> tuple[float, float, float, float]:
    """Return (T_H [K], P_H [W], dM_loss [kg/s], t_evap [s])."""
    t_h = HBAR * (C**3) / (8.0 * math.pi * G * mass_kg * KB)
    p_h = HBAR * (C**6) / (15360.0 * math.pi * (G**2) * (mass_kg**2))
    dm_loss = p_h / (C * C)
    t_evap = 5120.0 * math.pi * (G**2) * (mass_kg**3) / (HBAR * (C**4))
    return t_h, p_h, dm_loss, t_evap


def relativistic_capture_rate(mass_kg: float, rho: float) -> float:
    """Photon-sphere geometric capture cross-section (27/4 * pi * r_s^2) * rho * c."""
    r_s = schwarzschild_radius(mass_kg)
    sigma_cap = (27.0 / 4.0) * math.pi * r_s * r_s
    return sigma_cap * rho * C


# 21 verified milestones across 5 continuous Acts (~8:40 runtime).
# Tuple fields:
# (idx, act, approx_t_s, mass_kg, r_gauge_m, gauge_label, r_fred_m, r_ring_m, mdot_kgs, e_release_j, dmg_usd, label, near_miss)
STAGES = [
    # ---- ACT 1: STREET LEVEL (Indian Avenue — Coin Paradox, Coins/Keys/Trash -> Signs -> Lampposts -> Cars/Autos) ----
    (1,  1,  28, 1.00e12, 2.0,      "AT 2 m CURB",      2.0,     0.20, 1.0e-2, 1.2e6,   0,            "1.0e12 kg · Coins, Keys & Dry Leaves Lift (Hawking 356 MW Spark)", None),
    (2,  1,  52, 8.00e12, 2.0,      "AT 2 m CURB",      4.0,     0.50, 2.0e-1, 2.5e7,   4500,         "8.0e12 kg · Plastic Bins & Tea-Stall Awnings Tear Loose", None),
    (3,  1,  68, 5.00e13, 2.0,      "AT 2 m CURB",      7.5,     1.20, 5.0e0,  8.0e8,   48000,        "5.0e13 kg · Street Signs Shear Off Poles", "Red octagonal STOP road sign slices across Fred's POV"),
    (4,  1,  84, 3.00e14, 2.0,      "AT 2 m CURB",     12.0,     2.50, 2.0e2,  2.5e10,  650000,       "3.0e14 kg · Mass Absorption Beats Hawking! Streetlamps Snap", "Sheared steel streetlight cartwheels past Fred's raised hand"),
    (5,  1, 104, 1.50e15, 2.0,      "AT 2 m CURB",     20.0,     5.00, 8.0e3,  6.0e11,  5200000,      "1.5e15 kg · Autorickshaws & Parked Cars Enter Molten Accretion Ring", None),

    # ---- ACT 2: NEIGHBORHOOD TO DOWNTOWN (Hollow Walls -> Buses -> Towers -> Everest Mass Bedrock) ----
    (6,  2, 126, 8.00e15, 2.0,      "AT 2 m CURB",     32.0,     8.00, 2.0e5,  1.5e13,  24000000,     "8.0e15 kg · Hollow Houses & Rooftop Water Tanks Peel Wall-by-Wall", None),
    (7,  2, 148, 4.00e16, 2.0,      "AT 2 m CURB",     50.0,    12.00, 4.0e6,  3.5e14,  110000000,    "4.0e16 kg · 12-Ton City Buses & Mid-Rise Towers Shred Top-Down", None),
    (8,  2, 170, 2.50e17, 2.0,      "AT 2 m CURB",     85.0,    18.00, 1.0e8,  8.0e15,  680000000,    "2.5e17 kg · 27,500 C Plasma Torus (> 5x Sun Photosphere)", "Blue windowed facade wall + rooftop water tank tumble past Fred"),
    (9,  2, 194, 2.00e18, 2.0,      "AT 2 m CURB",    140.0,    25.00, 3.0e9,  2.0e17,  4200000000,   "2.0e18 kg · Downtown Blocks Stripped to Plinths (> Tsar Bomba)", None),
    (10, 2, 214, 5.00e18, 2.0,      "AT 2 m CURB",    240.0,    30.00, 2.0e10, 1.5e18,  18000000000,  "5.0e18 kg · Mount Everest Mass (d_s = 14.9 nm) — Bedrock Cracks!", None),

    # ---- ACT 3: TECTONIC CRUST & OCEANS + CONTINUOUS ASCENT THROUGH CLOUDS INTO ORBIT ----
    (11, 3, 238, 5.00e19, 2.0,      "AT 2 m CURB",    750.0,    60.00, 5.0e11, 4.0e19,  140000000000, "5.0e19 kg · Crust Plates Fracture (> 1960 Chile M 9.5); Fred Ascends", "Glowing crust basalt + steel girder rocket past Fred in dust deck"),
    (12, 3, 262, 8.00e20, 2.0,      "AT 2 m CURB",   4500.0,   150.00, 2.0e13, 2.0e21,  850000000000, "8.0e20 kg · Continuous Flight Through Storm Deck & Volcanic Lightning", None),
    (13, 3, 286, 1.00e22, 2.0,      "AT 2 m CURB",  35000.0,   400.00, 6.0e14, 8.0e22,  4500000000000,"1.0e22 kg · Arabian Sea & Bay of Bengal Spiral Skyward (1.9M C)", None),
    (14, 3, 310, 7.34e22, 2.0,      "AT 2 m CURB", 180000.0,   900.00, 2.0e16, 2.5e24,  19000000000000,"7.34e22 kg · 1 Moon Mass (d_s = 0.22 mm Grain of Sand) — Karman Line!", None),

    # ---- ACT 4: TRUE 1-COIN EVENT HORIZON -> EARTH SWALLOWED -> MOON SHREDDED ----
    (15, 4, 336, 8.00e23, 2.0,      "AT 2 m CURB", 8.0e5,   2500.00, 8.0e17, 6.0e26,  48000000000000,"8.0e23 kg · Continental Plates Buckle Into Orbital Torus", None),
    (16, 4, 358, M_EARTH, 2.0,      "AT 2 m CURB", 1.8e7,   6000.00, 1.0e20, 2.24e32, 110000000000000,"5.97e24 kg · 1.00 Earth Mass (d_s = 17.7 mm) — Earth Crosses Roche Limit!", None),
    (17, 4, 382, 7.406e24, 2.0,     "AT 2 m CURB", 2.5e7,   6500.00, 3.0e20, 3.10e32, 110000000000000,"7.41e24 kg · 1.24 Earth Masses (d_s = 22.0 mm = 1 Rupee Coin!) — Earth Swallowed", "Molten planetary mantle boulder streaks past Fred's orbital POV"),
    (18, 4, 408, M_JUP,   10.0,     "AT 10 m REF", 4.5e8,   4.0e4,   8.0e22, 1.20e35, 110000000000000,"1.90e27 kg · 1 Jupiter Mass (d_s = 5.64 m) — Moon Torn From Orbit & Shredded", None),

    # ---- ACT 5: SOLAR SYSTEM SWALLOWED -> QUIET SUNNY CALLBACK ----
    (19, 5, 434, M_SUN,   AU,       "AT 1 AU ORBIT", 5.0e10,  8.0e5,  5.0e25, 2.27e41, 110000000000000,"1.99e30 kg · 1 Solar Mass (d_s = 5.91 km) — Binary Cannibalization of Sun", None),
    (20, 5, 458, 4.688e35, AU,      "AT 1 AU ORBIT", 1.8e11,  8.0e8,  3.5e30, 8.00e44, 110000000000000,"4.69e35 kg · 236,000 M_sun (d_s = 1.39M km Sun Diameter!) — 143 G at 1 AU", None),
    (21, 5, 484, 3.022e39, 45.0*AU, "AT 45 AU EDGE", 1.2e13,  4.5e12, 1.2e39, 1.50e46, 110000000000000,"3.02e39 kg · 1.52 Billion M_sun (d_s = 60 AU) — Entire Solar System Swallowed", None),
]


def compute_stage(row):
    idx, act, t_s, m_kg, r_gauge_m, gauge_lbl, r_fred_m, r_ring_m, mdot_kgs, e_j, dmg_usd, label, near_miss = row
    r_s = schwarzschild_radius(m_kg)
    d_s = 2.0 * r_s
    g_gauge = (G * m_kg / (r_gauge_m * r_gauge_m)) / G0
    g_fred = (G * m_kg / (r_fred_m * r_fred_m)) / G0
    # Tidal gravity gradient across 1.75 m blocky Fred at Fred's viewing distance
    tidal_fred_g = (2.0 * G * m_kg * 1.75 / (r_fred_m**3)) / G0

    t_h, p_h, dm_hawk, t_evap = hawking_stats(m_kg)
    dm_rock = relativistic_capture_rate(m_kg, RHO_ROCK)
    dm_air = relativistic_capture_rate(m_kg, RHO_AIR)

    # Shakura-Sunyaev radiative equilibrium temperature in the active inner accretion ring
    flux = 3.0 * G * m_kg * mdot_kgs / (8.0 * math.pi * SIGMA_SB * (r_ring_m**3))
    t_acc_k = (T_AMBIENT_K**4 + flux) ** 0.25
    t_acc_c = t_acc_k - 273.15

    richter = (math.log10(max(1.0, e_j)) - 4.8) / 1.5

    return {
        "stage": idx,
        "act": act,
        "t": t_s,
        "mass_kg": float(f"{m_kg:.3e}"),
        "earth_masses": float(f"{m_kg / M_EARTH:.3e}"),
        "solar_masses": float(f"{m_kg / M_SUN:.3e}"),
        "rs_m": float(f"{r_s:.3e}"),
        "ds_m": float(f"{d_s:.3e}"),
        "r_gauge_m": r_gauge_m,
        "gauge_label": gauge_lbl,
        "g_pull": float(f"{g_gauge:.3e}"),
        "r_fred_m": r_fred_m,
        "g_fred": float(f"{g_fred:.3e}"),
        "tidal_fred_g": float(f"{tidal_fred_g:.3e}"),
        "hawking_temp_k": float(f"{t_h:.3e}"),
        "hawking_power_w": float(f"{p_h:.3e}"),
        "hawking_loss_kgs": float(f"{dm_hawk:.3e}"),
        "rock_capture_kgs": float(f"{dm_rock:.3e}"),
        "air_capture_kgs": float(f"{dm_air:.3e}"),
        "accretion_temp_c": round(t_acc_c, 1),
        "energy_j": float(f"{e_j:.3e}"),
        "richter_equiv": round(richter, 2),
        "damage_usd": dmg_usd,
        "label": label,
        "near_miss": near_miss,
    }


def fmt_len(m: float) -> str:
    if m >= AU * 0.1:
        return f"{m / AU:.2f} AU"
    if m >= 1000:
        return f"{m / 1000:,.2f} km"
    if m >= 1:
        return f"{m:.2f} m"
    if m >= 1e-3:
        return f"{m * 1e3:.2f} mm"
    if m >= 1e-6:
        return f"{m * 1e6:.1f} um"
    if m >= 1e-9:
        return f"{m * 1e9:.1f} nm"
    if m >= 1e-12:
        return f"{m * 1e12:.2f} pm"
    return f"{m * 1e15:.2f} fm"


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
        return f"${v/1e3:.1f}K"
    return f"${v:.0f}"


if __name__ == "__main__":
    results = [compute_stage(r) for r in STAGES]

    # Exact coin-paradox and benchmark reference constants exported alongside stages
    m_coin_5g = 0.005
    _, p_5g, _, t_evap_5g = hawking_stats(m_coin_5g)
    e_5g = m_coin_5g * C * C
    m_22mm = (0.011 * C * C) / (2.0 * G)
    roche_earth_22mm = 2.44 * ((3.0 * m_22mm / (4.0 * math.pi * RHO_EARTH)) ** (1.0 / 3.0))

    payload = {
        "benchmarks": {
            "coin_5g_mass": {
                "mass_kg": m_coin_5g,
                "ds_m": float(f"{2*schwarzschild_radius(m_coin_5g):.3e}"),
                "evap_time_s": float(f"{t_evap_5g:.3e}"),
                "energy_j": float(f"{e_5g:.3e}"),
                "tnt_kt": round(e_5g / 4.184e12, 1),
                "hiroshimas": round(e_5g / HIROSHIMA_J, 1),
                "hawking_power_w": float(f"{p_5g:.3e}"),
            },
            "coin_22mm_horizon": {
                "ds_mm": 22.0,
                "mass_kg": float(f"{m_22mm:.3e}"),
                "earth_masses": round(m_22mm / M_EARTH, 2),
                "roche_limit_earth_km": round(roche_earth_22mm / 1000.0, 0),
            },
            "earth_1_mass_ds_mm": round(2.0 * schwarzschild_radius(M_EARTH) * 1000.0, 2),
            "hawking_rock_crossover_kg": 1.031e14,
            "hawking_air_crossover_kg": 7.065e14,
        },
        "stages": results,
    }

    out_json = Path(__file__).parent / "numbers.json"
    out_json.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print(f"{'Stg':>3} | {'Act':>3} | {'t':>4} | {'Mass':>10} | {'d_s (Horizon)':>13} | {'G Pull':>10} | {'Richter':>7} | {'T_acc':>12} | {'Damage':>8}")
    print("-" * 100)
    for r in results:
        print(
            f"S{r['stage']:02d} | A{r['act']:>2} | {r['t']:3d}s | "
            f"{r['mass_kg']:9.2e} | {fmt_len(r['ds_m']):>13} | {r['g_pull']:9.2e}G | "
            f"M {r['richter_equiv']:5.2f} | {r['accretion_temp_c']:10,.0f} C | {fmt_usd(r['damage_usd']):>8}"
        )
    print(f"\nSaved {len(results)} verified stages + benchmarks -> {out_json}")
