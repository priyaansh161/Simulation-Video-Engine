# Video 06: PI, in all its eternity (draft 1, awaiting owner approval)

Lane: abstract math (black screen), no Fred. Voiced, ~8-9 min target. Order chosen by Claude on 2026-12-07; the owner's questions are the spine, new material fills the gaps.

## Style notes from the two reference shorts (inspiration only)
Both are Manim-style, ~16-24 s, silent (music + chalk-write sound only).
- Matte black. Cyan / coral / gold / lavender / pink on white axes and white serif (LaTeX-looking) titles fixed at top.
- Dashed construction lines, semi-transparent planes, dots with coordinate labels, a point that rides a curve while a live number counts up.
- Smooth 3D camera orbit and zoom, no hard cuts. Chalk/pen sound while text writes. Music-driven pacing.
- Short 2 shows how to *build* an idea in steps (point, then its shadow on the floor, then lift it).
What we add: narration, subheadings, a held key point per beat. Kit still to add: dashed lines, pseudo-3D orbit camera, chalk-write sound, math-serif typesetting (fractions, pi, square roots).

## Order
0. **Cold open (20 s).** Digits stream faster and faster. Cut to silence. "These digits never end, never repeat... and somewhere inside them is your phone number."
1. **What is pi? (Q1, Q2, Q10).** Unroll the circle (test card). Coin, bowl, stadium: same 3.14x at any size. A circle is the shape, pi is the number.
2. **Why this number? (Q11).** Square perimeter = 4 widths, triangle = 180 degrees: straight things give clean numbers. Bend the line into a circle and the clean number turns into 3.14159... and never settles.
3. **The 4,000-year chase.** Babylon 3.125, Egypt 3.16, Archimedes: 6, 12, 24, 48, 96 sides squeezing the circle (3.1408 to 3.1429), Zu Chongzhi 355/113, India: Madhava's infinite series (~1400s, Kerala), then computers. Counter climbs to the record. India beat sits here.
4. **It never ends, but we know it exactly (Q3).** 1/3 = 0.3333... yet exact. The series *is* the value: 4(1 - 1/3 + 1/5 - ...) walks toward pi on a number line. Irrational (Lambert 1761), transcendental (Lindemann 1882), so squaring the circle is impossible.
5. **How much pi do we actually need?** NASA: 15 digits. About 39-40 digits measures the observable universe to a hydrogen atom. So why 300+ trillion? (stress-testing computers, plus because we can).
6. **Inside the digits (Q4, Q5).** Digits 60-69 hold all ten digits, twice in a row (checked). Feynman point: 999999 at digit 762 (checked). Is your phone number in there? Probably, not proven (pi is not proven "normal").
7. **Does pi contain everything? (the centrepiece, ~2.5 min, owner's favourite idea).**
   - **7a The claim.** Every phone number, every date, the distance to the Sun and Moon, every film ever made, all written down in pi's digits. Not "infinite = everything": 0.01001000100001... is infinite and never repeats, yet "7" and "11" never appear. Counter-example on screen first, so the claim feels earned.
   - **7b The honest twist.** Nobody has proven it. If pi is "normal" then every string is in there, but normality is unproven, and it is not even known whether pi contains every string at all (Scientific American, 2024). Proven example for contrast: 0.123456789101112... (Champernowne) is proven normal, so it *does* contain everything, by construction. Tests on 22.4 trillion digits of pi show no sign of cheating.
   - **7c Watch it fill in (our own computation).** Counter over the digit stream: all 10 digits by digit 32, all 100 pairs by 605, all 1,000 triples by 8,553, every 4-digit PIN by 99,846. In the first 200,000 digits, 181,091 of the 1,000,000 six-digit strings have shown up (18.1%, exactly the random-chance prediction). "314159" appears at digit 176,451: pi contains itself. Your birthday as 6 digits has an 18% chance of being in the first 200k.
   - **7d Your phone number.** A 10-digit number is expected somewhere around the 10-billionth digit; we know over 300 trillion digits, so it is almost surely there. 0123456789 first appears at digit 17,387,594,880 (OEIS). "bard" spelled in digits shows up past digit 82 million.
   - **7e Pi in binary becomes a file cabinet.** 11.001001000011111101... Type "Hi" in ASCII bits: first found at binary place 18,025; "Pi" at 45,038 (ours). Every extra bit doubles the search. A 1 MB photo is 8,388,608 bits, so you'd expect to search to a position that is a number about 2.5 MILLION digits long. Atoms in the observable universe is a number only about 80 digits long. And writing the address down takes about a megabyte: as big as the photo itself. Pi is a library with no catalogue.
   - **7f The eternity beat (3-5 s silence on a held visual).** Pi contains your whole life story, and also every version with one detail wrong, and your life with a different ending, and static. Contains everything = tells you nothing. Optional tie: Borges' Library of Babel (check before use). One more genuinely cool fact: since 1995 (the BBP formula) we can jump to a spot in pi's hex digits without computing the ones before it: you can open the book anywhere, you just can't know which page you want.
8. **Pi escapes the circle (Q9).** Euler-helix-style 3D visual (from reference short 1): a spinning dot draws a sine wave, so radio, Wi-Fi, 5G all run on pi. f = 1/(2 pi sqrt(LC)). Then quick hits: bell curve, 1 + 1/4 + 1/9 + ... = pi^2/6 (Euler 1734), Buffon's needle.
9. **What if pi were 3? (channel signature).** Indiana, 1897: a bill that would have made pi 3.2 passed the House 67-0 and died in the Senate. Then the hexagon: if pi = 3, every circle is a hexagon. Ends on eternity line + **Up Next** teaser.

## Fact status (do not script anything marked TODO)
| Fact | Status |
|---|---|
| Feynman point at 762; 111@153, 555@177, 000@601; 4592307816 at 60-69 | **Computed by us** |
| NASA/JPL: 15 decimals for best interplanetary navigation; 39-40 decimals for universe-to-atom (one outlet says 38) | Sourced (JPL). Say "about 40". |
| Indiana bill passed House 67-0, Senate postponed indefinitely Feb 1897; bill text never names pi; the 3.2 figure comes from implied values | Sourced; bill number (246 vs 264) conflicts, avoid the number |
| "Feynman said this" | Folklore, first appears in Hofstadter 1985. Say "named after", never quote him. |
| Lambert 1761 (irrational), Lindemann 1882 (transcendental) | Sourced |
| Zu Chongzhi: 3.1415926 < pi < 3.1415927, and 355/113 | Sourced |
| Madhava ~1340-1425, series survive via later Kerala authors | Sourced; say "attributed to Madhava". |
| Aryabhata 3.1416 | **Disputed in sources. TODO** check before use. |
| Pi not proven normal | Sourced |
| River meanders near pi (Stolum 1996) | Replication failed. Cut, or present as "claimed". |
| Buffon's needle gives pi | True; the famous 355/113 needle result (Lazzarini) is suspect. Skip Lazzarini. |
| Record digits: 314 trillion (StorageReview, late 2025) | One source, no Guinness confirmation. **TODO** re-check at script time. |
| Basel: pi^2/6 by Euler 1734 | From memory. **TODO** source |
| 0123456789 at position 17,387,594,880; 6666666666 at 386,980,412; every 10-digit number within first ~10-50 billion digits | **TODO** verify with a pi-search source |
| Babylon 3.125 (~1900-1650 BCE), Egypt 3.16 (Rhind papyrus), Archimedes 3 10/71 to 3 1/7 | From memory. **TODO** source |
| Pi in binary starts 11.001001000011111101... | **Computed by us** (1M bits) |
| First 1/2/3/4-digit strings all present by digits 32 / 605 / 8,553 / 99,846; 181,091 distinct 6-digit strings in first 200k digits; 314159 at 176,451 | **Computed by us** (`pi_search_check.py`) |
| ASCII "Hi" in binary pi at place 18,025; "Pi" at 45,038; 1 MB = 8,388,608 bits, search position ~2.5 million digits long | **Computed by us** (`pi_binary_check.py`) |
| 0123456789 first at 17,387,594,880 | Sourced (OEIS A101815). 6666666666 claim still TODO, cut if unconfirmed. |
| Pi not even proven to contain every string (not known to be disjunctive); Champernowne proven normal; 0.01001000100001... lacks 7 and 11; "bard" past digit 82M; 22.4 trillion digits tested | Sourced (Scientific American 2024, pi2e.ch 2016) |
| BBP formula (1995): hex digit n of pi without earlier digits | Sourced |
| 1 MB photo = 8 million bits; atoms ~10^80 | Arithmetic from Gemini note; sound, state as "far more than" |

## Open questions for the owner
1. Is ~8-9 min the right length?
2. Music: classical strings like short 1, or electronic like short 2?
