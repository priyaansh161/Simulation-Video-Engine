"""
Awkward Scale 09: What If Gravity Turned Off for 60 Seconds?
Single source of truth for all physics calculations, 1D compressible Euler atmosphere
decompression, ocean elastic rebound, aircraft aerodynamics, waterfall zero-g drift,
orbital drift, locked-core caveat, and T=60s snap-back impacts.

Run from repo root:
    python -I videos/09-Turn-Off-Gravity-for-60-Seconds/numbers.py
"""
import json
import math
from pathlib import Path

G_ACCEL = 9.80665
R_EARTH = 6_371_000.0
OMEGA_EARTH = 2 * math.pi / 86164.0905
GAMMA_AIR = 1.4
R_AIR = 287.058
P0_SEA = 101_325.0
T0_ISA_K = 288.15
T0_MUMBAI_C = 28.0
T0_MUMBAI_K = T0_MUMBAI_C + 273.15
RHO_WATER = 1025.0
K_WATER = 2.2e9
V_EARTH_ORBIT = 29_780.0
AU_METERS = 1.495978707e11
V_MOON_ORBIT = 1_022.0
R_MOON_ORBIT = 3.844e8
CORE_PRESSURE_GPA = 360.0
JOULES_PER_TON_TNT = 4.184e9


def centrifugal_location(name: str, lat_deg: float) -> dict:
    lat = math.radians(lat_deg)
    v_tan_ms = OMEGA_EARTH * R_EARTH * math.cos(lat)
    a_cent_total = (OMEGA_EARTH ** 2) * R_EARTH * math.cos(lat)
    a_radial = a_cent_total * math.cos(lat)
    a_equatorward = a_cent_total * math.sin(lat)

    def h(t: float) -> float:
        return 0.5 * a_radial * (t ** 2)

    return {
        "name": name,
        "lat_deg": lat_deg,
        "v_tan_ms": round(v_tan_ms, 2),
        "v_tan_kmh": round(v_tan_ms * 3.6, 1),
        "a_radial_ms2": round(a_radial, 5),
        "a_equatorward_ms2": round(a_equatorward, 5),
        "h_5s_m": round(h(5.0), 3),
        "h_10s_m": round(h(10.0), 2),
        "h_20s_m": round(h(20.0), 2),
        "h_30s_m": round(h(30.0), 2),
        "h_45s_m": round(h(45.0), 2),
        "h_60s_m": round(h(60.0), 2),
        "v_up_60s_ms": round(a_radial * 60.0, 2),
        "d_tangent_60s_km": round(v_tan_ms * 60.0 / 1000.0, 2),
    }


def simulate_atmosphere_euler() -> dict:
    """
    Fine-grid 1D compressible Euler (Rusanov finite-volume) solver for an isothermal
    hydrostatic atmosphere when g switches to 0 at t = 0 for 60 seconds.
    Grid: N = 800, dz = 100 m (0..80 km), dt = 0.125 s (CFL ~ 0.43).
    """
    H = R_AIR * T0_ISA_K / G_ACCEL  # ~8,434 m
    rho0 = P0_SEA / (R_AIR * T0_ISA_K)
    c0 = math.sqrt(GAMMA_AIR * R_AIR * T0_ISA_K)

    N = 800
    dz = 100.0
    z = [(i + 0.5) * dz for i in range(N)]
    rho = [rho0 * math.exp(-zi / H) for zi in z]
    mom = [0.0] * N
    P = [P0_SEA * math.exp(-zi / H) for zi in z]
    E = [Pi / (GAMMA_AIR - 1.0) for Pi in P]

    dt = 0.125
    t = 0.0
    sample_times = [0, 1, 2, 3, 5, 8, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]
    samples = {}

    def readout(idx: int, sea_level_correction: float = 1.0) -> dict:
        ri = rho[idx]
        vi = mom[idx] / ri
        Pi = (GAMMA_AIR - 1.0) * max(1e-6, E[idx] - 0.5 * ri * vi * vi) * sea_level_correction
        Ti_K = (Pi / sea_level_correction) / (ri * R_AIR)
        eq_alt_m = max(0.0, -H * math.log(max(1e-6, Pi / P0_SEA)))
        # Exact dry-adiabatic temperature scaling for Mumbai (28 C -> T_mumbai_K * (Ti_K / T0_ISA_K))
        t_mumbai_dry_c = T0_MUMBAI_K * (Ti_K / T0_ISA_K) - 273.15
        return {
            "p_kpa": round(Pi / 1000.0, 1),
            "p_pct": round(100.0 * Pi / P0_SEA, 1),
            "rho_pct": round(100.0 * ri / rho0, 1),
            "t_isa_c": round(Ti_K - 273.15, 1),
            "t_mumbai_dry_c": round(t_mumbai_dry_c, 1),
            "v_up_ms": round(vi, 1),
            "v_up_kmh": round(vi * 3.6, 1),
            "eq_alt_m": round(eq_alt_m, 0),
        }

    # Cell 0 center is at 50 m; factor exp(+50/H) maps cell 0 cleanly to z = 0 m sea level
    z0_corr = math.exp(50.0 / H)
    dew_flash_s = None
    freeze_s = None
    everest_s = None

    while t <= 60.01:
        r0 = readout(0, z0_corr)
        if dew_flash_s is None and r0["t_mumbai_dry_c"] <= 22.0:
            dew_flash_s = round(t, 2)
        if freeze_s is None and r0["t_mumbai_dry_c"] <= 0.0:
            freeze_s = round(t, 2)
        if everest_s is None and r0["p_kpa"] <= 33.7:
            everest_s = round(t, 2)

        for st in sample_times:
            if st not in samples and abs(t - st) < dt * 0.51:
                samples[st] = {
                    "t_s": st,
                    "sea_level": r0,
                    "sky_1km": readout(10),
                    "cruise_10700m": readout(107),
                }

        v = [mom[i] / rho[i] for i in range(N)]
        P = [(GAMMA_AIR - 1.0) * max(1e-6, E[i] - 0.5 * rho[i] * v[i] ** 2) for i in range(N)]
        c = [math.sqrt(GAMMA_AIR * P[i] / rho[i]) for i in range(N)]

        F_rho = [0.0] * (N + 1)
        F_mom = [0.0] * (N + 1)
        F_E = [0.0] * (N + 1)

        F_rho[0] = 0.0
        F_mom[0] = P[0]
        F_E[0] = 0.0

        for i in range(1, N):
            rl, vl, pl, el, cl = rho[i - 1], v[i - 1], P[i - 1], E[i - 1], c[i - 1]
            rr, vr, pr, er, cr = rho[i], v[i], P[i], E[i], c[i]
            smax = max(abs(vl) + cl, abs(vr) + cr)
            F_rho[i] = 0.5 * (rl * vl + rr * vr) - 0.5 * smax * (rr - rl)
            F_mom[i] = 0.5 * (rl * vl * vl + pl + rr * vr * vr + pr) - 0.5 * smax * (rr * vr - rl * vl)
            F_E[i] = 0.5 * ((el + pl) * vl + (er + pr) * vr) - 0.5 * smax * (er - el)

        rn, vn, pn, en = rho[N - 1], v[N - 1], P[N - 1], E[N - 1]
        F_rho[N] = rn * vn
        F_mom[N] = rn * vn * vn + pn
        F_E[N] = (en + pn) * vn

        for i in range(N):
            rho[i] -= (dt / dz) * (F_rho[i + 1] - F_rho[i])
            mom[i] -= (dt / dz) * (F_mom[i + 1] - F_mom[i])
            E[i] -= (dt / dz) * (F_E[i + 1] - F_E[i])
        t += dt

    return {
        "scale_height_m": round(H, 1),
        "sound_speed_ms": round(c0, 1),
        "rarefaction_to_cruise_s": round(10_700.0 / c0, 1),
        "mumbai_condensation_fog_s": dew_flash_s,
        "mumbai_freezing_s": freeze_s,
        "everest_summit_pressure_s": everest_s,
        "timeline": [samples[st] for st in sample_times],
    }


def ocean_decompression(depth_m: float = 3700.0, arabian_depth_m: float = 2734.0) -> dict:
    c_w = math.sqrt(K_WATER / RHO_WATER)

    def calc(d: float) -> dict:
        p_bottom_mpa = RHO_WATER * G_ACCEL * d / 1e6
        dh = 0.5 * RHO_WATER * G_ACCEL * (d ** 2) / K_WATER
        t_wave = d / c_w
        v_launch = dh / t_wave
        return {
            "depth_m": d,
            "bottom_pressure_mpa": round(p_bottom_mpa, 1),
            "bottom_pressure_atm": round(p_bottom_mpa * 1e6 / P0_SEA, 0),
            "elastic_rebound_m": round(dh, 1),
            "wave_time_s": round(t_wave, 2),
            "launch_speed_ms": round(v_launch, 1),
            "launch_speed_kmh": round(v_launch * 3.6, 1),
            "h_30s_ballistic_m": round(dh + v_launch * max(0.0, 30.0 - t_wave), 0),
            "h_60s_ballistic_m": round(dh + v_launch * max(0.0, 60.0 - t_wave), 0),
        }

    return {
        "sound_speed_water_ms": round(c_w, 1),
        "global_mean_ocean": calc(depth_m),
        "arabian_sea": calc(arabian_depth_m),
    }


def airliner_physics() -> dict:
    v_cruise_ms = 250.0  # 900 km/h
    alt_m = 10_700.0
    alpha_5s_deg = math.degrees(math.atan2(49.0, v_cruise_ms))
    climb_20s_1g_m = 0.5 * G_ACCEL * (20.0 ** 2)
    return {
        "cruise_alt_m": alt_m,
        "cruise_alt_ft": 35_100,
        "cruise_speed_kmh": 900,
        "initial_unbalanced_lift_g": 1.0,
        "initial_upward_accel_ms2": round(G_ACCEL, 2),
        "updraft_angle_shift_5s_deg": round(alpha_5s_deg, 1),
        "climb_20s_at_1g_m": round(climb_20s_1g_m, 0),
    }


def waterfall_physics() -> dict:
    cliff_h = 45.0
    v_lip = 4.5
    normal_fall_time = math.sqrt(2 * cliff_h / G_ACCEL)
    normal_impact_speed = math.sqrt(v_lip ** 2 + (G_ACCEL * normal_fall_time) ** 2)
    return {
        "cliff_height_m": cliff_h,
        "lip_speed_ms": v_lip,
        "normal_fall_time_s": round(normal_fall_time, 2),
        "normal_impact_speed_ms": round(normal_impact_speed, 1),
        "normal_impact_speed_kmh": round(normal_impact_speed * 3.6, 1),
        "zero_g_horizontal_reach_10s_m": round(v_lip * 10.0, 1),
        "zero_g_horizontal_reach_60s_m": round(v_lip * 60.0, 1),
    }


def orbital_and_core_physics() -> dict:
    earth_tangent_km = V_EARTH_ORBIT * 60.0 / 1000.0
    earth_outward_m = 0.5 * (V_EARTH_ORBIT ** 2 / AU_METERS) * (60.0 ** 2)
    moon_tangent_km = V_MOON_ORBIT * 60.0 / 1000.0
    moon_outward_m = 0.5 * (V_MOON_ORBIT ** 2 / R_MOON_ORBIT) * (60.0 ** 2)
    core_rebound_60s_km = 0.5 * G_ACCEL * (60.0 ** 2) / 1000.0
    crust_fracture_time_s = math.sqrt(2.0 * 1062.0 / G_ACCEL)
    return {
        "earth_orbit_speed_kms": round(V_EARTH_ORBIT / 1000.0, 2),
        "earth_tangent_60s_km": round(earth_tangent_km, 1),
        "earth_radial_drift_60s_m": round(earth_outward_m, 2),
        "moon_orbit_speed_kms": round(V_MOON_ORBIT / 1000.0, 3),
        "moon_tangent_60s_km": round(moon_tangent_km, 1),
        "moon_radial_drift_60s_m": round(moon_outward_m, 2),
        "core_pressure_gpa": CORE_PRESSURE_GPA,
        "core_pressure_atm_millions": 3.55,
        "unlocked_crust_fracture_s": round(crust_fracture_time_s, 1),
        "unlocked_radial_expansion_60s_km": round(core_rebound_60s_km, 1),
    }


def snapback_impacts() -> dict:
    def drop(name: str, height_m: float, mass_kg: float) -> dict:
        t_fall = math.sqrt(2.0 * height_m / G_ACCEL)
        v_hit = math.sqrt(2.0 * G_ACCEL * height_m)
        ke_j = 0.5 * mass_kg * (v_hit ** 2)
        return {
            "name": name,
            "height_m": height_m,
            "mass_kg": mass_kg,
            "fall_time_s": round(t_fall, 2),
            "impact_speed_ms": round(v_hit, 1),
            "impact_speed_kmh": round(v_hit * 3.6, 1),
            "impact_energy_mj": round(ke_j / 1e6, 3),
            "tnt_tons": round(ke_j / JOULES_PER_TON_TNT, 2),
        }

    return {
        "mumbai_fred_centrifugal": drop("Fred (Mumbai, pure centrifugal)", 54.5, 75.0),
        "mumbai_autorickshaw": drop("Autorickshaw (55 m)", 55.0, 360.0),
        "mumbai_best_bus": drop("Mumbai BEST Bus (55 m)", 55.0, 11_000.0),
        "desert_pickup": drop("Desert Pickup (49 m)", 48.5, 2_200.0),
        "container_ship_250m": drop("Container Ship (250 m drop)", 250.0, 100_000_000.0),
    }


def main() -> None:
    data = {
        "episode": "09-Turn-Off-Gravity-for-60-Seconds",
        "premise": "Earth's solid interior stays locked; surface, ocean, and atmospheric gravity switch to 0.00 m/s^2 for exactly 60.0 seconds, then snap back to 9.81 m/s^2.",
        "locations": {
            "equator": centrifugal_location("Equator", 0.0),
            "mumbai": centrifugal_location("Mumbai", 19.08),
            "western_ghats": centrifugal_location("Western Ghats Rainforest", 14.5),
            "arabian_sea": centrifugal_location("Arabian Sea", 15.2),
            "thar_desert": centrifugal_location("Thar Desert (Jaisalmer)", 26.9),
        },
        "atmosphere": simulate_atmosphere_euler(),
        "ocean": ocean_decompression(),
        "airliner": airliner_physics(),
        "waterfall": waterfall_physics(),
        "orbital_and_core": orbital_and_core_physics(),
        "snapback": snapback_impacts(),
    }

    out_path = Path(__file__).with_name("numbers.json")
    out_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Wrote {out_path}")

    atm = data["atmosphere"]
    print(f"Mumbai dew-point fog flash: T+{atm['mumbai_condensation_fog_s']}s | Freezing 0C: T+{atm['mumbai_freezing_s']}s | Everest summit P (33.7 kPa): T+{atm['everest_summit_pressure_s']}s")
    for row in atm["timeline"]:
        if row["t_s"] in (0, 2, 5, 10, 15, 20, 30, 45, 60):
            s = row["sea_level"]
            p = row["cruise_10700m"]
            print(f"  T+{row['t_s']:2d}s | SeaLevel: {s['p_kpa']:5.1f} kPa ({s['p_pct']:5.1f}%, eq {s['eq_alt_m']:5.0f}m), dryT={s['t_mumbai_dry_c']:5.1f}C | Cruise 10.7km: v_up={p['v_up_ms']:5.1f} m/s ({p['v_up_kmh']:5.1f} km/h)")
    sb = data["snapback"]
    print("Ship 250m snapback:", sb["container_ship_250m"])
    print("Bus 55m snapback:", sb["mumbai_best_bus"])


if __name__ == "__main__":
    main()
