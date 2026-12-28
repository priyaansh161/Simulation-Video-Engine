# The Face in Pi (v024): sources
Script: `Mostly-Unpacked-Explainer-Engine/src/videos/v024-face-in-pi/SCRIPT.txt`

Mira, her mother and the photo are **imagined** ("Imagine a woman called Mira"). The library is our picture of pi. The rest is real.

| Claim | Source | Note |
|---|---|---|
| Smiley at place 2,861,628 of pi in binary (first bit after the point = place 1), 25 bits in rows of 5: 01010 01010 00000 10001 01110 | Our own search: `pi_face_search.js` (Chudnovsky), checked by `pi_face_check.py` (Machin) | Search checked against known hex digits of pi at 1,000,000 and 10,000,000. The face was chosen before the search |
| Every birthday (day, month, year as six digits, 36,600 dates) is within eleven million decimals | Our own count: `pi_dates_words.js` | Last to appear: 120154 at decimal 10,428,740. Checked with one program |
| MAA at 3,025, HOME at 277,193, LOVE at 363,057 | `pi_dates_words.js`; places checked by a second program | Code: A=1 ... Z=26, five bits a letter |
| 6x6 takes about 2,000 times longer than 5x5 | 2^36 / 2^25 = 2,048 | Expected search, if pi behaves randomly |
| 7x7 expects more than half of all known digits | 2^49 = 5.6e14 bits; 314 trillion decimals = 1.04e15 bits | About 54%. 8x8 would need about 18,000 times all known digits |
| 314 trillion digits, almost four months | https://www.tomshardware.com/pc-components/storage/pi-calculating-record-shattered-at-314-trillion-digits-with-a-four-month-run-on-a-single-server-storagereview-retakes-the-crown-thanks-to-storage-bandwidth | StorageReview, Nov 2025. Checked again 2026-12-28: still the record (y-cruncher list and Guinness World Records, 110 days; Guinness's "340 trillionth" headline is a typo, its text says 314) |
| Digits look like a fair dice; not proved | Berkeley Lab (opened): https://www2.lbl.gov/Science-Articles/Archive/pi-random.html | |
| Not even proved that every digit appears forever | Wikipedia, Normal number (opened): https://en.wikipedia.org/wiki/Normal_number | "It has not even been proven that all digits actually occur infinitely many times" |
| Formula that opens pi far ahead; thought impossible | Same Berkeley Lab page; https://en.wikipedia.org/wiki/Bailey-Borwein-Plouffe_formula | Found 1995. Works in binary and base 16. A page number as long as Mira's would still be out of reach |
| Page number of about 2.5 million digits, a month aloud, as big as the photo | 1 MB photo = 8,388,608 bits; x log10(2) = 2,525,223 digits = 29 days at one a second | Expected place, if pi behaves randomly |
| Pi in Einstein's equation for gravity | https://www.mit.edu/~ashrstnv/einstein-field-equation.html | 8 pi G / c^4 |
