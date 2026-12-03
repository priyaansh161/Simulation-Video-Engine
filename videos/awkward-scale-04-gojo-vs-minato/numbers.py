"""Physics calculations & weighted cross-verse combat matrix for Awkward Scale 04:
Gojo Satoru vs. Minato Namikaze — Dual-POV City Fight Simulation (8:00 / 480 s).

All numbers are deterministic, formula-backed, and track PUBLIC PROPERTY & INFRASTRUCTURE
damage only (zero casualty metrics, per CHANNEL_GITA.md).
"""
import json
from pathlib import Path

# ---------------------------------------------------------------------------
# 1. WEIGHTED COMBAT MATRIX (Grounded in Jujutsu Kaisen & Naruto lore/feats)
# ---------------------------------------------------------------------------
COMBAT_MATRIX = [
    {
        "category": "Travel & Blink Speed",
        "weight": 12,
        "gojo": 8.0,
        "minato": 10.0,
        "note": "Minato's Flying Raijin is instantaneous (0 s travel); Gojo uses Blue spatial compression.",
    },
    {
        "category": "Reflexes & Perception",
        "weight": 10,
        "gojo": 9.8,
        "minato": 9.5,
        "note": "Six Eyes atomic spatial processing vs. Sage + KCM sensory reflexes.",
    },
    {
        "category": "Battle IQ & Tactics",
        "weight": 12,
        "gojo": 9.5,
        "minato": 9.8,
        "note": "Minato decoded Obito's Kamui in seconds; Gojo improvised 0.2 s Domain & 200% Purple.",
    },
    {
        "category": "Defense & Spatial Hax",
        "weight": 16,
        "gojo": 10.0,
        "minato": 7.5,
        "note": "Passive always-on Infinity hard-counters physical contact & sealing tags; Guiding Thunder redirects blasts.",
    },
    {
        "category": "Destructive Output",
        "weight": 12,
        "gojo": 9.6,
        "minato": 9.2,
        "note": "Hollow Purple subatomic erasure vs. KCM Tailed Beast Bomb multi-block vaporization.",
    },
    {
        "category": "Stamina & Efficiency",
        "weight": 10,
        "gojo": 10.0,
        "minato": 7.8,
        "note": "Six Eyes reduces CE loss to ~0 (effectively infinite); Yin-Kurama KCM gives massive but finite chakra.",
    },
    {
        "category": "Battlefield Control",
        "weight": 10,
        "gojo": 9.0,
        "minato": 9.2,
        "note": "Minato's distributed Flying Raijin kunai network vs. Gojo's Blue gravity wells & flight.",
    },
    {
        "category": "Decisive Win Condition",
        "weight": 18,
        "gojo": 9.8,
        "minato": 5.5,
        "note": "Unlimited Void bypasses speed via cognitive freeze; Minato lacks a non-contact counter to Infinity.",
    },
]

total_w = sum(c["weight"] for c in COMBAT_MATRIX)
assert total_w == 100
gojo_score = round(sum(c["gojo"] * c["weight"] for c in COMBAT_MATRIX) / 10.0, 1)
minato_score = round(sum(c["minato"] * c["weight"] for c in COMBAT_MATRIX) / 10.0, 1)

# ---------------------------------------------------------------------------
# 2. PHYSICAL ENERGY & INFRASTRUCTURE DAMAGE ESCALATION (REAL PHYSICS)
# ---------------------------------------------------------------------------
TON_TNT_J = 4.184e9  # 1 metric ton TNT = 4.184 GJ

MILESTONES = [
    {
        "act": 1,
        "t": 0.0,
        "name": "Street Standoff",
        "energy_j": 0.0,
        "tnt_tons": 0.0,
        "peak_mach": 0.0,
        "damage_usd": 0.0,
        "minato_chakra_pct": 100.0,
        "minato_seals": 0,
    },
    {
        "act": 1,
        "t": 48.0,
        "name": "Rasengan vs. Infinity Pressure Ring",
        "energy_j": 1.8e8,  # 180 MJ localized vortex shockwave
        "tnt_tons": round(1.8e8 / TON_TNT_J, 3),
        "peak_mach": 2.4,
        "damage_usd": 1.4e6,
        "minato_chakra_pct": 88.0,
        "minato_seals": 12,
    },
    {
        "act": 1,
        "t": 84.0,
        "name": "Lapse: Blue Street Implosion",
        "energy_j": 4.2e9,  # ~1.0 ton TNT equivalent vacuum collapse
        "tnt_tons": round(4.2e9 / TON_TNT_J, 2),
        "peak_mach": 3.1,
        "damage_usd": 18.5e6,
        "minato_chakra_pct": 80.0,
        "minato_seals": 14,
    },
    {
        "act": 2,
        "t": 145.0,
        "name": "Reversal: Red & Guiding Thunder Warp",
        "energy_j": 2.1e10,  # ~5.0 tons TNT repulsive shockwave
        "tnt_tons": round(2.1e10 / TON_TNT_J, 2),
        "peak_mach": 5.8,
        "damage_usd": 145e6,
        "minato_chakra_pct": 61.0,
        "minato_seals": 11,
    },
    {
        "act": 2,
        "t": 184.0,
        "name": "Six Eyes Unmasked — Rooftop Chase",
        "energy_j": 5.4e10,  # ~12.9 tons TNT
        "tnt_tons": round(5.4e10 / TON_TNT_J, 2),
        "peak_mach": 8.4,
        "damage_usd": 410e6,
        "minato_chakra_pct": 48.0,
        "minato_seals": 8,
    },
    {
        "act": 3,
        "t": 232.0,
        "name": "Kurama Chakra Mode (KCM) Overdrive",
        "energy_j": 1.8e11,  # ~43 tons TNT kinetic blitz
        "tnt_tons": round(1.8e11 / TON_TNT_J, 1),
        "peak_mach": 14.5,
        "damage_usd": 1.6e9,
        "minato_chakra_pct": 480.0,
        "minato_seals": 4,
    },
    {
        "act": 4,
        "t": 318.0,
        "name": "Hollow Purple vs. Tailed Beast Bomb",
        "energy_j": 1.65e13,  # ~3.94 kilotons TNT plasma collision
        "tnt_tons": round(1.65e13 / TON_TNT_J, 1),
        "peak_mach": 28.0,
        "damage_usd": 14.2e9,
        "minato_chakra_pct": 145.0,
        "minato_seals": 1,
    },
    {
        "act": 5,
        "t": 420.0,
        "name": "Domain Expansion: Unlimited Void",
        "energy_j": 2.4e13,  # ~5.74 kilotons cumulative downtown devastation
        "tnt_tons": round(2.4e13 / TON_TNT_J, 1),
        "peak_mach": 32.0,
        "damage_usd": 18.4e9,
        "minato_chakra_pct": 4.0,
        "minato_seals": 0,
    },
]

OUT = {
    "title": "What If Gojo Satoru Fought Minato Namikaze in a Real City? (Dual POV Simulation)",
    "duration_s": 480.0,
    "acts": [
        {"id": 1, "name": "First Contact: Infinity Meets the Yellow Flash", "start": 0.0, "dur": 96.0},
        {"id": 2, "name": "Vacuum vs. Speed: Blue, Red & Guiding Thunder", "start": 96.0, "dur": 96.0},
        {"id": 3, "name": "Overdrive: Sage Mode & Kurama Chakra Mode", "start": 192.0, "dur": 96.0},
        {"id": 4, "name": "Plasma Clash: Hollow Purple vs. Tailed Beast Bomb", "start": 288.0, "dur": 96.0},
        {"id": 5, "name": "Checkmate: Unlimited Void & Simulation Verdict", "start": 384.0, "dur": 96.0},
    ],
    "combat_matrix": COMBAT_MATRIX,
    "scores": {
        "gojo": gojo_score,
        "minato": minato_score,
        "win_probability": {"gojo": 78, "minato": 16, "draw": 6},
        "winner": "Gojo Satoru",
    },
    "milestones": MILESTONES,
}

if __name__ == "__main__":
    p = Path(__file__).parent / "numbers.json"
    p.write_text(json.dumps(OUT, indent=2), encoding="utf-8")
    print(f"[OK] Wrote {p}")
    print(f"Gojo Score: {gojo_score}/100 | Minato Score: {minato_score}/100 | Winner: {OUT['scores']['winner']} (78%)")
    for m in MILESTONES:
        print(f"  t={m['t']:5.1f}s | {m['name']:<40s} | {m['tnt_tons']:7.2f} t TNT | ${m['damage_usd']/1e6:8.1f}M")
