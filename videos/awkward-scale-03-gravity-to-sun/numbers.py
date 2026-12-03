"""Exact physics calculations for awkward-scale-03:
"What If Earth's Gravity Increased Until It Matched the Sun?"

Rule:
  - Earth's surface gravity starts at g0 = 1.00 g (9.80665 m/s^2).
  - Every 4 seconds, gravity increases by +0.25 g (+2.4517 m/s^2) in an arithmetic progression.
  - Because g = G*M / R^2 (with R approx R_earth), increasing gravity by factor k means
    Earth's effective gravitational mass scales as M(k) = k * M_earth.
  - At tick 108 (432 s = 7 min 12 s of simulation), k = 28.00 g (274.59 m/s^2),
    matching and just crossing the Sun's surface gravity of 274.0 m/s^2 (27.94 g).

All constants from NASA Fact Sheets, CODATA, and standard atmospheric/geophysical references.
"""
import math

# --- Physical & astronomical constants ---
G = 6.67430e-11          # m^3 kg^-1 s^-2 (CODATA 2018)
g0 = 9.80665             # m/s^2 (standard Earth gravity)
M_EARTH = 5.9722e24      # kg (NASA Earth Fact Sheet)
R_EARTH = 6.371e6        # m (mean Earth radius)
RHO_EARTH = 5514.0       # kg/m^3

M_SUN = 1.98847e30       # kg (NASA Sun Fact Sheet)
R_SUN = 6.957e8          # m
G_SUN = 274.0            # m/s^2 (NASA Sun Fact Sheet photosphere gravity)
G_SUN_RATIO = G_SUN / g0 # ~27.9402 g

M_MOON = 7.342e22        # kg
R_MOON = 1.7374e6        # m
RHO_MOON = 3344.0        # kg/m^3
D_MOON = 384_400e3       # m (mean Earth-Moon distance)

M_URANUS_E = 14.536      # Earth masses (NASA Uranus Fact Sheet)
M_NEPTUNE_E = 17.147     # Earth masses (NASA Neptune Fact Sheet)
G_JUPITER_RATIO = 24.79 / g0  # ~2.528 g (NASA Jupiter Fact Sheet)

AU = 1.495978707e11      # m
D_VENUS_MIN = 41.4e9     # m (closest approach ~0.277 AU)
D_MARS_MIN = 54.6e9      # m (closest approach ~0.365 AU)

# --- Progression parameters ---
STEP_G = 0.25            # +0.25 g per tick
TICK_S = 4.0             # every 4 seconds
START_OFFSET_S = 55.0    # video timestamp where tick 0 (1.00 g) begins
MAX_TICKS = 108          # 1.00 + 108 * 0.25 = 28.00 g (432 s = 7:12)

# --- Environment & biomechanics constants ---
HUMAN_MASS = 75.0        # kg
T0_K = 288.15            # K (15 C global mean surface temperature)
GAMMA_AIR = 1.4          # diatomic ideal gas
H0_ATM = 8500.0          # m (Earth atmospheric scale height at 1 g)
RHO_WATER = 1025.0       # kg/m^3 (seawater)
K_WATER = 2.2e9          # Pa (seawater bulk modulus)
MARIANA_D = 10_984.0     # m (Challenger Deep)
MEAN_OCEAN_D = 3_688.0   # m (NOAA mean ocean depth)
EVEREST_H = 8_849.0      # m
ISS_ALT = 420_000.0      # m
GEO_ALT = 35_786_000.0   # m
C_LIGHT = 299_792_458.0  # m/s


def k_at_tick(n: int) -> float:
    return 1.0 + n * STEP_G


def tick_of_k(k: float) -> float:
    return (k - 1.0) / STEP_G


def video_time(k: float) -> str:
    sec = START_OFFSET_S + tick_of_k(k) * TICK_S
    m, s = divmod(int(round(sec)), 60)
    return f"{m}:{s:02d}"


def escape_vel_kms(k: float) -> float:
    return math.sqrt(2 * G * k * M_EARTH / R_EARTH) / 1000.0


def scale_height_m(k: float) -> float:
    return H0_ATM / k


def adiabatic_temp_c(k: float) -> float:
    t_k = T0_K * (k ** ((GAMMA_AIR - 1.0) / GAMMA_AIR))
    return t_k - 273.15


def mariana_gpa(k: float) -> float:
    return RHO_WATER * (k * g0) * MARIANA_D / 1e9


def ocean_compression_drop_m(k: float) -> float:
    # Tait equation approximation for seawater (K0 = 2.2 GPa, K' ~ 7):
    # dV/V0 = (1/Kp) * ln(1 + Kp * dP / K0) using mean column pressure dP = 0.5*rho*dg*D
    kp = 7.0
    dp = 0.5 * RHO_WATER * ((k - 1.0) * g0) * MEAN_OCEAN_D
    frac = math.log(1.0 + kp * dp / K_WATER) / kp
    return MEAN_OCEAN_D * frac


def moon_perigee_km(k: float) -> float:
    # Starting from circular orbit at D_MOON, instantaneous/fast mass jump to k*M_earth:
    # r_p = r_a / (2k - 1)
    return (D_MOON / (2.0 * k - 1.0)) / 1000.0


def roche_fluid_km(k: float) -> float:
    # Fluid Roche limit for Moon around Earth of mass k * M_earth (approx constant radius)
    return 2.44 * (R_EARTH / 1000.0) * ((k * RHO_EARTH / RHO_MOON) ** (1.0 / 3.0))


def hill_sphere_mkm(k: float) -> float:
    return (AU * ((k * M_EARTH) / (3.0 * M_SUN)) ** (1.0 / 3.0)) / 1e9


def sat_drop_k(alt_m: float, hit_alt_m: float = 100_000.0) -> float:
    # Solve (R_E + alt) / (2k - 1) = R_E + hit_alt
    r_a = R_EARTH + alt_m
    r_p = R_EARTH + hit_alt_m
    return 0.5 * (r_a / r_p + 1.0)


def moon_plunge_hours(k: float) -> float:
    # Half orbital period of the newly eccentric orbit (from apogee D_MOON to perigee):
    # a = (r_a + r_p) / 2 = r_a * k / (2k - 1)
    a = D_MOON * k / (2.0 * k - 1.0)
    half_T = math.pi * math.sqrt((a ** 3) / (G * k * M_EARTH))
    return half_T / 3600.0


def max_mountain_m(k: float) -> float:
    # Earth crustal rock strength limits mountains to ~10 km at 1 g; scales as 1/k
    return 10_000.0 / k


def grav_time_dilation_s_per_yr(k: float) -> float:
    # Fractional clock slowdown at surface vs infinity: GM / (R c^2)
    frac = G * k * M_EARTH / (R_EARTH * C_LIGHT ** 2)
    return frac * 365.25 * 86400.0


if __name__ == "__main__":
    print("=== AWKWARD-SCALE-03: GRAVITY TO THE SUN ===")
    print(f"Sun surface gravity: {G_SUN:.1f} m/s^2 = {G_SUN_RATIO:.2f} g")
    print(f"Progression: +0.25 g every 4 s -> {MAX_TICKS} ticks = {MAX_TICKS * TICK_S:.0f} s ({MAX_TICKS * TICK_S / 60:.2f} min)")
    print(f"Sim window: 0:55 to {video_time(28.0)} | +23 s ending/outro = 8:30 (510 s)\n")

    print("--- SATELLITE DE-ORBIT THRESHOLDS ---")
    print(f"ISS (420 km) hits 100 km atmosphere at k = {sat_drop_k(ISS_ALT):.3f} g (tick 1 = 1.25 g!)")
    print(f"GPS (20,200 km) hits atmosphere at k = {sat_drop_k(20_200e3):.2f} g")
    print(f"GEO (35,786 km) hits atmosphere at k = {sat_drop_k(GEO_ALT):.2f} g\n")

    print("--- MILESTONE TABLE ---")
    milestones = [1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 7.0, 10.0, 12.0, 14.5, 17.25, 20.0, 24.0, 28.0]
    hdr = f"{'g':>5} | {'m/s2':>6} | {'vid_t':>5} | {'75kg':>6} | {'atm':>4} | {'H_atm':>6} | {'T_ad':>6} | {'MarGPa':>6} | {'MaxMtn':>6} | {'v_esc':>5} | {'MoonRp':>7} | {'Roche':>6} | {'Hill':>5}"
    print(hdr)
    print("-" * len(hdr))
    for k in milestones:
        print(
            f"{k:5.2f} | {k*g0:6.1f} | {video_time(k):>5} | {HUMAN_MASS*k:6.0f} | {k:4.1f} | "
            f"{scale_height_m(k):6.0f} | {adiabatic_temp_c(k):5.0f}C | {mariana_gpa(k):6.2f} | "
            f"{max_mountain_m(k):6.0f} | {escape_vel_kms(k):5.1f} | {moon_perigee_km(k):7.0f} | "
            f"{roche_fluid_km(k):6.0f} | {hill_sphere_mkm(k):5.2f}"
        )

    print("\n--- KEY EXTRA STATS ---")
    print(f"Bird flight power factor (g^1.5): at 1.5 g = {1.5**1.5:.2f}x | at 2.0 g = {2.0**1.5:.2f}x | at 3.0 g = {3.0**1.5:.2f}x")
    print(f"Wave / raindrop speed factor (sqrt(g)): at 4 g = {math.sqrt(4):.2f}x | at 9 g = {math.sqrt(9):.2f}x | at 28 g = {math.sqrt(28):.2f}x")
    print(f"Ocean compression sea-level drop (mean 3,688 m): at 10 g = {ocean_compression_drop_m(10):.0f} m | at 28 g = {ocean_compression_drop_m(28):.0f} m")
    # Find exact k where Moon perigee crosses Earth's expanding fluid Roche limit
    for i in range(1, 2800):
        kk = 1.0 + i * 0.01
        if moon_perigee_km(kk) <= roche_fluid_km(kk):
            print(f"Moon perigee crosses fluid Roche limit at k = {kk:.2f} g (r_p = {moon_perigee_km(kk):,.0f} km, Roche = {roche_fluid_km(kk):,.0f} km)")
            break
    print(f"At 28 g: Moon perigee = {moon_perigee_km(28):,.0f} km (only {moon_perigee_km(28) - R_EARTH/1000:,.0f} km above surface!)")
    print(f"At 28 g: Moon plunge time (apogee to perigee) = {moon_plunge_hours(28):.1f} hours ({moon_plunge_hours(28)/24:.2f} days)")
    print(f"At 28 g: Earth mass = 28 M_earth ({28/M_URANUS_E:.2f}x Uranus, {28/M_NEPTUNE_E:.2f}x Neptune, {28/332946*100:.4f}% of Sun)")
    print(f"At 28 g: Gravitational pull on Venus (min dist) & Mars (min dist) increases 28x")
    print(f"At 28 g: Surface clock runs slower than space by {grav_time_dilation_s_per_yr(28):.2f} s/year (vs {grav_time_dilation_s_per_yr(1):.3f} s/year at 1 g)")
    print(f"Exact Sun gravity (27.94 g) reached at video time {video_time(G_SUN_RATIO)} (tick {tick_of_k(G_SUN_RATIO):.2f})")
