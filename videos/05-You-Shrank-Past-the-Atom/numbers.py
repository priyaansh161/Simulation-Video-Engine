"""awkward-scale-05: What If You Shrank by Half Every 6 Seconds?

Every number in the script and HUD comes from here.  Run:  python -I numbers.py
Rule: Fred's height L(t) = 1.75 m * 2^(-t/6), smooth and continuous (t = seconds since the first shrink).
Everything Fred is made of shrinks with him (mass ~ L^3). Everything else is real physics.
"""
import math

# ---------- constants (sources in SOURCES at the bottom) ----------
L0, M0 = 1.75, 75.0            # Fred: height m, mass kg
P = 6.0                        # seconds per halving
g = 9.81
k_B = 1.380649e-23
RHO_AIR, MU_AIR = 1.20, 1.81e-5          # 20 C
T_CHAI = 353.15                          # 80 C cutting chai
RHO_CHAI, MU_CHAI, GAMMA_CHAI = 972.0, 0.355e-3, 0.0626   # water at 80 C
M_H2O = 2.99e-26                          # kg per water molecule
D_RBC_STEAM = 15e-6                       # steam/fog droplet ~10-20 um
H_ATOM = 1.06e-10                         # hydrogen atom diameter (2 x Bohr radius)
PROTON = 2 * 0.8414e-15                   # proton charge diameter (CODATA 2018 r = 0.8414 fm)
QUARK_LIMIT = 2 * 0.43e-18                # ZEUS 2016: quark radius < 0.43e-18 m (95% CL)
PLANCK = 1.616255e-35
STADIUM = 150.0                           # Narendra Modi Stadium field ~160 x 140 m

def L(n): return L0 * 2 ** -n
def n_at(size): return math.log2(L0 / size)
def t_at(size): return P * n_at(size)
def mass(n): return M0 * 2 ** (-3 * n)

def fmt_len(x):
    for unit, f in (("m", 1), ("cm", 1e-2), ("mm", 1e-3), ("um", 1e-6), ("nm", 1e-9), ("pm", 1e-12), ("fm", 1e-15), ("am", 1e-18)):
        if x >= f: return f"{x / f:.3g} {unit}"
    return f"{x:.3g} m"

def fmt_mass(x):
    for unit, f in (("kg", 1), ("g", 1e-3), ("mg", 1e-6), ("ug", 1e-9), ("ng", 1e-12), ("pg", 1e-15), ("fg", 1e-18)):
        if x >= f: return f"{x / f:.3g} {unit}"
    return f"{x:.3g} kg"

def mmss(s): return f"{int(s // 60)}:{s % 60:04.1f}"

# ---------- falling: drag = Stokes + quadratic (human-shaped body, scaled) ----------
def terminal_v(n):
    s = L(n) / L0
    m, A, w = mass(n), 0.70 * s * s, 0.30 * s        # frontal area, body width
    a, b, c = 0.5 * RHO_AIR * 1.0 * A, 3 * math.pi * MU_AIR * w, -m * g
    v = (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a)
    return v, RHO_AIR * v * w / MU_AIR                # speed, Reynolds number

# ---------- Brownian jiggle in hot chai (Stokes-Einstein, 3D rms in 1 s) ----------
def brownian_1s(n):
    r = L(n) / 2
    D = k_B * T_CHAI / (6 * math.pi * MU_CHAI * r)
    return math.sqrt(6 * D * 1.0)

def counter_fall(t_step, h=0.9, dt=1e-4):
    """Fred steps off the 0.9 m counter at shrink-time t_step (he keeps shrinking while falling). Returns (fall time, landing speed)."""
    t, y, v = t_step, h, 0.0
    while y > 0:
        n = t / P; s = L(n) / L0
        m, A, w = mass(n), 0.70 * s * s, 0.30 * s
        a = g - (0.5 * RHO_AIR * A * v * v + 3 * math.pi * MU_AIR * w * v) / m
        v += a * dt; y -= v * dt; t += dt
    return t - t_step, v

CAPILLARY = math.sqrt(GAMMA_CHAI / (RHO_CHAI * g))           # below this, surface tension beats weight
V_H2O = math.sqrt(3 * k_B * T_CHAI / M_H2O)                   # rms speed of water molecules at 80 C
N_LIGHTER_THAN_H2O = math.log2(M0 / M_H2O) / 3                # Fred lighter than one water molecule
ATOM_TO_PROTON = H_ATOM / PROTON

MILESTONES = [
    ("start, ordering a cutting chai", L0),
    ("half: kid height, counter at eye level", L0 / 2),
    ("cutting-chai glass (~9 cm)", 0.09),
    ("sugar cube (~1.5 cm)", 0.015),
    ("red ant (~5 mm)", 5e-3),
    ("capillary length: stands on chai", CAPILLARY),
    ("sugar grain (~0.5 mm)", 5e-4),
    ("dust mite (~0.25 mm)", 2.5e-4),
    ("human hair width (~70 um)", 70e-6),
    ("steam droplet (~15 um)", D_RBC_STEAM),
    ("milk fat globule (~3 um)", 3e-6),
    ("Brownian ~ own height per s (~1 um)", 1e-6),
    ("violet light wavelength (400 nm)", 400e-9),
    ("casein micelle (~150 nm)", 150e-9),
    ("sucrose molecule (~1 nm)", 1e-9),
    ("water molecule (~0.28 nm)", 0.28e-9),
    ("hydrogen atom (0.106 nm)", H_ATOM),
    ("proton (1.68 fm)", PROTON),
    ("quark size limit (< 0.86 am)", QUARK_LIMIT),
    ("Planck length", PLANCK),
]

if __name__ == "__main__":
    print(f"Rule: halve every {P:.0f} s. Total halvings to Planck = {n_at(PLANCK):.1f} -> {mmss(t_at(PLANCK))} of shrinking\n")
    print(f"{'milestone':42s} {'size':>10s} {'halving':>8s} {'t':>8s} {'mass':>10s}")
    for name, size in MILESTONES:
        n = n_at(size)
        print(f"{name:42s} {fmt_len(size):>10s} {n:8.1f} {mmss(t_at(size)):>8s} {fmt_mass(mass(n)):>10s}")

    print("\nFalling (terminal speed in air, Reynolds number):")
    for size in (1.75, 0.09, 0.01, 1e-3, 1e-4, 1e-5):
        v, re = terminal_v(n_at(size))
        print(f"  {fmt_len(size):>8s}: {v:8.3g} m/s   Re {re:8.3g}   fall 0.9 m counter in {0.9 / v:6.2g} s (at terminal)")

    for ts in (36, 37.6, 40, 45):
        ft, vl = counter_fall(ts)
        print(f"  step off counter at shrink t={ts:4.1f}s (size {fmt_len(L(ts / P))}): fall {ft:.2f} s, lands at {vl:.2f} m/s (= hopping off a {vl * vl / (2 * g) * 100:.0f} cm step)")
    print(f"\nCapillary length of hot chai: {CAPILLARY * 1e3:.2f} mm (t = {mmss(t_at(CAPILLARY))})")
    for size in (10e-6, 3e-6, 1e-6, 400e-9):
        print(f"Brownian jiggle at {fmt_len(size):>7s}: {fmt_len(brownian_1s(n_at(size))):>8s} per second = {brownian_1s(n_at(size)) / size:.2f} body heights")
    print(f"Water molecules at 80 C: rms {V_H2O:.0f} m/s = {V_H2O * 3.6:.0f} km/h")
    print(f"Fred lighter than one water molecule at halving {N_LIGHTER_THAN_H2O:.1f}, size {fmt_len(L(N_LIGHTER_THAN_H2O))}, t {mmss(P * N_LIGHTER_THAN_H2O)}")
    print(f"Hydrogen atom / proton = {ATOM_TO_PROTON:,.0f}x. If the atom were the stadium ({STADIUM:.0f} m), the proton = {STADIUM / ATOM_TO_PROTON * 1e3:.1f} mm (a mustard seed)")
    print(f"Inside the atom (H atom -> proton): {n_at(PROTON) - n_at(H_ATOM):.1f} halvings = {P * (n_at(PROTON) - n_at(H_ATOM)):.0f} s")
    print(f"Desert (quark limit -> Planck): {n_at(PLANCK) - n_at(QUARK_LIMIT):.1f} halvings = {P * (n_at(PLANCK) - n_at(QUARK_LIMIT)):.0f} s -> shown x10 = {P * (n_at(PLANCK) - n_at(QUARK_LIMIT)) / 10:.0f} s")
    humans_kg = 8.1e9 * 62.0                      # ~8.1 billion people, ~62 kg average adult-weighted mass
    print(f"All humans squeezed to nuclear density (2.3e17 kg/m3): {humans_kg / 2.3e17 * 1e6:.1f} cm3 (a sugar cube is ~2-4 cm3)")
    print(f"Strength-to-weight vs normal: x{L0 / 0.005:.0f} at ant size (5 mm)")

SOURCES = """
Haldane, 'On Being the Right Size' (1926): falls, strength-to-weight, square-cube law.
Water at 80 C: surface tension 62.6 mN/m, viscosity 0.355 mPa s, density 972 kg/m3 (Engineering ToolBox / CRC Handbook).
Stokes-Einstein diffusion (Einstein 1905); Brown 1827.
Casein micelles avg ~150 nm (Univ. of Guelph Dairy Science & Technology ebook; cryo-TEM ~170 nm).
CODATA 2018: proton charge radius 0.8414 fm, Planck length 1.616255e-35 m, Bohr radius 52.9 pm.
ZEUS Collaboration, Phys. Lett. B 757 (2016) 468: quark radius < 0.43e-16 cm (95% CL).
Narendra Modi Stadium field ~160 x 140 m (Wikipedia).
"""
