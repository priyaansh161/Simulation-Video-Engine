"""Every number that appears on screen or in the voice for video 13 (RULES #6).

Source ids (S1..S27) point to SOURCES.md. Computed values are computed here, not typed.
Run: python numbers.py      -> prints the table and writes numbers.json for the build
(the explainer build reads ../Mostly-Unpacked-Explainer-Engine/src/videos/v013/numbers.json,
copied there by hand or by the build step; never retype a number in the TSX).
"""
import json
from pathlib import Path

N = {}


def put(key, value, src, show=None, note=""):
    N[key] = {"value": value, "src": src, "show": show if show is not None else str(value), "note": note}


# Dot 2008-09
put("rate_2009", 0.25, "S1", "0.25%", "BoC policy rate floor, 21 Apr 2009")
put("wef_score", 6.8, "S2", "6.8 / 7", "WEF 2008, soundest banks, rank 1")

# Dot 2009-19
put("real_price_growth_2005_2025", 101, "S4", "+101%")
put("us_real_price_growth", 30, "S4", "+30%")
put("aus_real_price_growth", 79, "S4", "+79%")
put("peer_countries", 18, "S4", "18")
put("homes_per_1000_canada", 424, "S5", "424")
put("homes_per_1000_g7", 470, "S5", "~470", "two Scotiabank notes say 471 and 480")
put("homes_short", 1_800_000, "S5", "1.8 million")

# Dot 2020-21
put("rate_2020", 0.25, "S3", "0.25%")
put("pr_target_2021", 401_000, "S8", "401,000")
put("pathway_2021", 90_000, "S9", "90,000")
put("price_jump_2021", 25.3, "S3", "+25%", "MLS HPI 2021")

# Dot 2022
put("student_spend_2022_bn", 37.3, "S10", "$37.3 billion")
put("student_gdp_share", 1.2, "S10", "1.2% of GDP")
put("ontario_college_tuition_share", 76, "S23", "~76%", "single source (consulting report via CBC)")
tr_2022, tr_2023 = 1_500_978, 2_198_679
put("temp_residents_2022", tr_2022, "S11", "1.5 million")
put("temp_residents_2023", tr_2023, "S11", "2.2 million")
growth = round((tr_2023 / tr_2022 - 1) * 100)
put("temp_residents_growth_pct", growth, "S11 computed", f"+{growth}%")

# Dot 2023
put("pop_growth_2023", 3.2, "S11", "+3.2%")
put("pop_growth_record_year", 1957, "S11", "since 1957")
pr_spots = 400_000
put("pr_spots_per_year", pr_spots, "S8/S15", "~400,000 / year")
wait_years = round(tr_2023 / pr_spots, 1)
put("queue_years", wait_years, "S19 computed", f"{wait_years} years", "VO says 'more than five years'")
put("forged_letters", 700, "S17", "~700")

# Dot 2024 (I)
put("lmia_price_low", 25_000, "S21", "$25,000")
put("lmia_price_high", 45_000, "S21", "$45,000")
put("lmia_ads_brampton_share", "almost a quarter", "S21", "~1 in 4")
put("rent_peak_2024", 2_202, "S14", "$2,202 / month")

# Dot 2024 (II)
put("pr_target_old_2025", 485_000, "S15", "485,000")
put("pr_target_new_2025", 395_000, "S15", "395,000")
put("encampment_days", 100, "S27", "100+ days")
put("permits_expiring", "tens of thousands", "S27", "tens of thousands", "advocates' ~70,000; not shown as a hard number")

# Dot 2025-26
put("youth_unemployment_sep_2025", 14.7, "S13", "14.7%")
put("rent_dec_2025", 2_060, "S14", "$2,060 / month")
rent_drop = round((2_202 - 2_060) / 2_202 * 100, 1)
put("rent_below_peak_pct", rent_drop, "S14 computed", f"-{rent_drop}%")
put("cec_draws_2025", [["8 Jan", 542], ["12 Jun", 529], ["12 Nov", 533]], "S20", "8 Jan 542 / 12 Jun 529 / 12 Nov 533",
    "dated draws, shown in date order (NOT a rising flick: the script's 529-533-547 order would imply a trend that isn't there); card lands on the 2025 high")
put("cec_cutoff_high_2025", 547, "S20", "547")
put("cec_latest_2026", 518, "S20b", "518 (Sep 2026)", "not spoken; small print on the card")
put("gdp_growth_since_2022", 5, "S12", "+5%", "'more than five percent'")
put("gdp_per_person_since_2022", -1.4, "S12", "-1.4%")

if __name__ == "__main__":
    for k, v in N.items():
        print(f"{k:34} {v['show']:28} {v['src']}")
    Path(__file__).with_name("numbers.json").write_text(json.dumps(N, indent=1))
    assert growth == 46 and wait_years == 5.5 and rent_drop == 6.4
