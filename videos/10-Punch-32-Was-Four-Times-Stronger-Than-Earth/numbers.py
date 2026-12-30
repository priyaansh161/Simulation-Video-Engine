"""Verified physics model for Awkward Scale Episode 10:
What If Every Punch Got 10x Stronger? (100 J to Planet Killer)

Rule:
  - Punch #n delivers kinetic energy E(n) = 100 * 10^(n - 1) Joules (n = 1..32).
  - Effective striking mass m_eff = 2.9 kg (Walilko et al., 2005 BJSM: hand + forearm
    + coupled shoulder inertia in a straight punch).
  - Relativistic kinetic energy E_k = (gamma - 1) * m_eff * c^2 used for ALL punches
    so sub-relativistic and ultra-relativistic speeds are seamlessly unified.
  - Atmospheric shockwave overpressure radius R_blast (5 psi / 34.5 kPa structural damage
    threshold) via Hopkinson-Cranz cube-root scaling: R_5psi = 4.6 * W_kg^(1/3) meters
    (Glasstone & Dolan, 1977; Kinney & Graham, 1985), capped/noted once R exceeds
    atmospheric scale height (~8.4 km) or Earth's circumference.
  - Richter / moment magnitude seismic equivalent: log10(E_J) = 1.5 * M_w + 4.8
    (Kanamori, 1977; Gutenberg-Richter relation).
  - Earth gravitational binding energy (PREM layered density profile):
    U_earth = 2.49e32 J (vs uniform sphere 2.24e32 J).
  - Boiling all Earth's oceans (1.37e21 kg from 15 C to 100 C + vaporization):
    Q_oceans = m * (c_p * 85 + L_v) = 1.37e21 * (4186*85 + 2.26e6) = 3.58e27 J?
    Let's compute accurately in code below!

Outputs: numbers.json alongside this script.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

# Physical constants (SI)
C = 299_792_458.0                # speed of light (m/s)
C_SOUND = 343.0                  # sea-level speed of sound at 20 C (m/s)
M_EFF = 2.9                      # effective punch mass (kg), Walilko et al. 2005
TNT_J_PER_KG = 4.184e6           # 1 kg TNT = 4.184 MJ (NIST)
R_EARTH_KM = 6_371.0             # mean Earth radius (km)
U_EARTH_UNIFORM = 2.24e32        # uniform-sphere gravitational binding energy (J)
U_EARTH_PREM = 2.49e32           # PREM density-profile gravitational binding energy (J)

# Ocean boiling energy (exact calculation)
M_OCEANS_KG = 1.37e21            # NOAA total mass of Earth's oceans (kg)
CP_WATER = 4186.0                # J/(kg*K)
LV_WATER = 2.257e6               # J/kg latent heat of vaporization
Q_BOIL_OCEANS = M_OCEANS_KG * (CP_WATER * (100.0 - 4.0) + LV_WATER)  # mean deep ocean ~4 C

# Famous real-world energy benchmarks (Joules)
BENCHMARKS = {
    "untrained_punch": 100.0,
    "heavyweight_boxer": 1_000.0,       # Walilko et al. 2005 / elite heavyweight ~1 kJ
    "50_bmg_rifle": 18_000.0,           # ~18 kJ muzzle energy
    "sedan_100kmh": 5.79e5,             # 1,500 kg car at 100 km/h
    "moab_11t_tnt": 4.60e10,            # GBU-43/B MOAB (~11 tons TNT)
    "hiroshima_15kt": 6.30e13,          # Little Boy (~15 kt TNT)
    "tsar_bomba_50mt": 2.10e17,         # 50 Mt TNT test (1961)
    "tohoku_2011_total": 1.9e18,        # Mw 9.1 radiated + strain energy scale (~2e18 radiated)
    "world_annual_energy": 6.2e20,      # ~620 EJ/yr global primary energy consumption
    "chicxulub_asteroid": 4.2e23,       # ~100 teratons TNT (66 Ma impactor)
    "boil_all_oceans": Q_BOIL_OCEANS,   # ~3.64e27 J
    "earth_binding_prem": U_EARTH_PREM, # 2.49e32 J
}

SI_JOULES = [
    (1e30, "QJ", "quettajoules"),
    (1e27, "RJ", "ronnajoules"),
    (1e24, "YJ", "yottajoules"),
    (1e21, "ZJ", "zettajoules"),
    (1e18, "EJ", "exajoules"),
    (1e15, "PJ", "petajoules"),
    (1e12, "TJ", "terajoules"),
    (1e9,  "GJ", "gigajoules"),
    (1e6,  "MJ", "megajoules"),
    (1e3,  "kJ", "kilojoules"),
    (1.0,  "J",  "joules"),
]


def fmt_joules(e: float) -> tuple[str, str]:
    for scale, sym, word in SI_JOULES:
        if e >= scale * 0.999:
            val = e / scale
            num = f"{val:,.0f}" if abs(val - round(val)) < 1e-6 else f"{val:,.1f}"
            return f"{num} {sym}", f"{num} {word}"
    return f"{e:.1f} J", f"{e:.1f} joules"


def fmt_tnt(e: float) -> str:
    kg = e / TNT_J_PER_KG
    if kg < 1e-3:
        return f"{kg * 1e6:.1f} mg TNT"
    if kg < 1.0:
        return f"{kg * 1e3:.0f} g TNT"
    if kg < 1e3:
        return f"{kg:.1f} kg TNT"
    tons = kg / 1e3
    for scale, label in [
        (1e24, "yottatons"),
        (1e21, "zettatons"),
        (1e18, "exatons"),
        (1e15, "petatons"),
        (1e12, "teratons"),
        (1e9,  "gigatons"),
        (1e6,  "megatons"),
        (1e3,  "kilotons"),
        (1.0,  "tons"),
    ]:
        if tons >= scale * 0.999:
            v = tons / scale
            return f"{v:,.1f} {label} TNT" if v < 100 else f"{v:,.0f} {label} TNT"
    return f"{tons:.2f} tons TNT"


def relativistic_speed(e_j: float, mass_kg: float = M_EFF) -> dict:
    mc2 = mass_kg * C * C
    gamma = 1.0 + e_j / mc2
    if gamma < 1.0001:
        # Use exact Taylor-safe formula to avoid catastrophic cancellation
        # v/c = sqrt(2x + x^2) / (1 + x), where x = E / (mc^2)
        x = e_j / mc2
        beta = math.sqrt(2.0 * x + x * x) / (1.0 + x)
    elif gamma > 1e7:
        # 1 - beta = 1 / (2 * gamma^2)
        one_minus_beta = 1.0 / (2.0 * gamma * gamma)
        beta = 1.0 - one_minus_beta
    else:
        beta = math.sqrt(1.0 - 1.0 / (gamma * gamma))

    v_ms = beta * C
    v_kmh = v_ms * 3.6
    mach = v_ms / C_SOUND

    if mach < 0.85:
        label = f"{v_kmh:,.0f} km/h"
    elif beta < 0.01:
        label = f"Mach {mach:,.1f}" if mach < 100 else f"Mach {mach:,.0f}"
    elif gamma < 100.0:
        pct = beta * 100.0
        if pct < 99.0:
            label = f"{pct:.1f}% c"
        else:
            label = f"{pct:.2f}% c"
    elif gamma < 1e4:
        # Show exact trailing digits without ever rounding to 100%
        one_minus_beta = 1.0 / (2.0 * gamma * gamma)
        pct_str = f"{(1.0 - one_minus_beta) * 100.0:.6f}".rstrip("0")
        label = f"{pct_str}% c"
    else:
        nines = int(math.floor(-math.log10(1.0 / (2.0 * gamma * gamma))))
        label = f"99.{'9' * min(max(nines - 2, 4), 6)}...% c (gamma {gamma:.1e})"

    return {
        "v_ms": v_ms,
        "v_kmh": v_kmh,
        "mach": mach,
        "beta": beta,
        "gamma": gamma,
        "one_minus_beta": 1.0 / (2.0 * gamma * gamma) if gamma > 10 else 1.0 - beta,
        "display": label,
    }


def blast_radius_m(e_j: float) -> float:
    """Hopkinson-Cranz 5 psi (34.5 kPa) air-blast structural damage radius in meters.
    Standard nuclear/HE scaling: R_5psi ~ 4.6 m * (W_kg TNT)^(1/3).
    """
    w_kg = e_j / TNT_J_PER_KG
    if w_kg < 1e-4:
        return 0.35
    r = 4.6 * (w_kg ** (1.0 / 3.0))
    return r


def fmt_radius(r_m: float) -> str:
    if r_m < 1000.0:
        return f"{r_m:,.1f} m" if r_m < 10 else f"{r_m:,.0f} m"
    km = r_m / 1000.0
    if km >= 20_015.0:  # half Earth circumference = planet-wrapping
        return "GLOBAL (20,000+ km)"
    return f"{km:,.1f} km" if km < 100 else f"{km:,.0f} km"


# Story beats for all 32 punches (irregular narrative timing!)
TARGETS = {
    1:  ("Gym Heavy Bag (Warm-Up Jab)",           "$0",        "UNTRAINED HUMAN PUNCH"),
    2:  ("Gym Heavy Bag (Chain Screeches)",       "$0",        "ELITE HEAVYWEIGHT BOXER"),
    3:  ("Gym Heavy Bag Explodes -> Brick Wall",  "$1,200",    "10x HEAVYWEIGHT · WALL BREACH"),
    4:  ("Mumbai Street Banyan/Neem Tree",        "$5,800",    "5.5x .50 BMG SNIPER ROUND"),
    5:  ("Steel Lamppost + Mach 2.4 Boom",        "$34,000",   "MACH 2.4 SONIC BOOM"),
    6:  ("Parked Sedan Cartwheels Down Road",     "$95,000",   "CAR AT 415 KM/H IMPACT"),
    7:  ("11-Ton BEST Red Bus Launched",          "$480,000",  "ORBITAL FIST SPEED (MACH 24)"),
    8:  ("3-Story Corner Concrete Building",      "$3.4M",     "TOMAHAWK MISSILE WARHEAD"),
    9:  ("28-Story Mumbai Skyscraper Base",       "$410M",     "2.4 TONS TNT · TOWER SHEARED"),
    10: ("Marine Drive Concrete Seawall",         "$2.2B",     "2x MOAB (MOTHER OF ALL BOMBS)"),
    11: ("Arabian Sea Pier & Water Cavity",       "$8.5B",     "239 TONS TNT · 0.28% LIGHT SPEED"),
    12: ("Harbor Crown Shockwave",                "$24B",      "2.4 KILOTONS TNT · 0.88% c"),
    13: ("Mumbai Bay Mushroom Cloud",             "$95B",      "1.6x HIROSHIMA (24 KT TNT)"),
    14: ("Coastal Metropolis Shockfront",         "$310B",     "240 KILOTONS TNT · 8.7% c"),
    15: ("Western Ghats Mountain Ridge",          "$640B",     "2.4 MEGATONS TNT · 27% c"),
    16: ("Relativistic Air-Fusion Flash",         "$1.8T",     "68.3% c · ATMOSPHERIC FUSION"),
    17: ("Subcontinental Plasma Shockfront",      "$4.5T",     "4.8x TSAR BOMBA · 97.8% c"),
    18: ("Indian Tectonic Crust Cracks",          "$12T",      "MAGNITUDE 9.5 QUAKE ENERGY"),
    19: ("Stratosphere Punched Into Space",       "$28T",      "24 GIGATONS TNT · 99.9997% c"),
    20: ("Subcontinent Crater Rim",               "$52T",      "1.6x ANNUAL GLOBAL HUMAN ENERGY"),
    21: ("Hemisphere Cloud Stripper",             "$78T",      "2.4 TERATONS TNT"),
    22: ("Globe-Wrapping Shockwave Ring",         "$105T",     "24 TERATONS TNT"),
    23: ("Dinosaur-Killer Ejecta Plume",          "$125T",     "2.4x CHICXULUB ASTEROID"),
    24: ("Global Firestorm & Crustal Rip",        "$135T",     "24x CHICXULUB ASTEROID"),
    25: ("Boiling Continental Shelf Seas",        "$140T",     "100 YOTTAJOULES · STEAM PLUMES"),
    26: ("Global Ocean Steam Veil",               "$140T",     "27% OF ALL EARTH OCEANS BOILED"),
    27: ("Every Ocean Vaporized & Air Stripped",  "$140T",     "2.7x TOTAL OCEAN BOIL ENERGY"),
    28: ("Crust Melted Into Magma Ocean",         "$140T",     "100 RONNAJOULES · MANTLE SPLIT"),
    29: ("Hemisphere Mantle Fracture",            "$140T",     "1 QUETTAJOULE · CORE EXPOSED"),
    30: ("Continents Lifted Into Orbit",          "$140T",     "4% EARTH BINDING ENERGY"),
    31: ("Planet Splits Wide Open",               "$140T",     "40% EARTH BINDING ENERGY"),
    32: ("Earth Shatters Into Debris Ring",       "ALL OF IT", "4.0x EARTH BINDING ENERGY"),
}


def main() -> None:
    # Sanity checks on bag punch #3 (45 kg heavy bag)
    bag_mass = 45.0
    bag_v3 = math.sqrt(2.0 * 10_000.0 / bag_mass)
    bag_peak_force_n = (bag_mass * bag_v3) / 0.010  # ~10 ms impact contact time

    punches = []
    for n in range(1, 33):
        e = 100.0 * (10.0 ** (n - 1))
        si_short, si_spoken = fmt_joules(e)
        spd = relativistic_speed(e)
        r_m = blast_radius_m(e)
        mw = (math.log10(e) - 4.8) / 1.5
        target, dmg, tag = TARGETS[n]
        punches.append({
            "punch": n,
            "energy_j": e,
            "energy_sci": f"10^{n + 1} J",
            "energy_si": si_short,
            "energy_spoken": si_spoken,
            "tnt": fmt_tnt(e),
            "speed": spd,
            "blast_radius_m": round(r_m, 2),
            "blast_radius_display": fmt_radius(r_m),
            "richter_mw": round(mw, 1),
            "target": target,
            "public_damage": dmg,
            "tag": tag,
        })

    out = {
        "episode": 10,
        "slug": "10-Punch-32-Was-Four-Times-Stronger-Than-Earth",
        "title_working": "What If Every Punch Got 10x Stronger? (100 J to Planet Killer)",
        "rule": "E(n) = 100 * 10^(n - 1) J; Fred is invulnerable, cannot stop irregular involuntary punches, and from Punch #7 onward Newton's third law recoil launches him backward/upward across Mumbai and into space.",
        "constants": {
            "m_eff_kg": M_EFF,
            "mc2_j": M_EFF * C * C,
            "c_sound_ms": C_SOUND,
            "q_boil_oceans_j": Q_BOIL_OCEANS,
            "u_earth_uniform_j": U_EARTH_UNIFORM,
            "u_earth_prem_j": U_EARTH_PREM,
            "bag_45kg_punch3_v_ms": round(bag_v3, 2),
            "bag_45kg_punch3_v_kmh": round(bag_v3 * 3.6, 1),
            "bag_45kg_punch3_force_kn": round(bag_peak_force_n / 1000.0, 1),
        },
        "benchmarks": BENCHMARKS,
        "punches": punches,
    }

    dest = Path(__file__).resolve().parent / "numbers.json"
    dest.write_text(json.dumps(out, indent=2), encoding="utf-8")

    print(f"Wrote {dest}")
    print(f"m_eff * c^2 = {M_EFF * C * C:.3e} J | Boil all oceans = {Q_BOIL_OCEANS:.3e} J | Earth PREM binding = {U_EARTH_PREM:.3e} J")
    print(f"Punch #3 on 45 kg heavy bag: {bag_v3:.1f} m/s ({bag_v3*3.6:.0f} km/h), peak ~{bag_peak_force_n/1000:.0f} kN (~{bag_peak_force_n/9810:.1f} metric tons force)")
    print()
    print(f"{'#':>2} | {'Energy':>10} | {'TNT Equiv':>22} | {'Fist Speed':>24} | {'5psi Blast':>18} | Target")
    print("-" * 120)
    for p in punches:
        print(
            f"{p['punch']:>2} | {p['energy_si']:>10} | {p['tnt']:>22} | "
            f"{p['speed']['display']:>24} | {p['blast_radius_display']:>18} | {p['target']}"
        )


if __name__ == "__main__":
    main()
