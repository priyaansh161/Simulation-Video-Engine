# Director's review: Act 1 (§0-2, 0:00-1:48), preview v1, 2026-12-13

Contact sheet: `act1_contact_sheet.jpg` (one frame every 1.5 s). Scores 1-5: focal point / scale / motion motivated / colour on-story / clutter.

| Shot | Score | Note | Action |
|---|---|---|---|
| 0.1-0.3 string, graph paper, cards pin | 4 | the line draws itself first (owner); string scallops before cards land look a bit like a wave | kept; reads as the string settling |
| 0.4 L001-L002 over the line | 3 → 4 | was a 17 s static overview | camera now drifts right along the line, who-cards land on Punjab / Brampton / Toronto |
| 0.5 tents dive | 4 | strong hook image; tents small | full tent page comes in Act 4 |
| 0.6 our answer | 4 | red pen "a dream it couldn't keep", signed our read | - |
| 1.x 2008 page | 4 | letters rain from the first word now (was 4 s of empty page) | - |
| 1.3 dial | 5 | the needle falling is the decision | - |
| 2.x 2015 page | 3 → 4 | empty page for 6 s, labels overlapped | calendar flips 2009 → 2025 on L009; chart and cards moved apart |

Weakest still: the 2008/2015 pages use half the page at a time; the lamp vignette greys the page corners. Placeholder SFX (video 11 set) until the v013 SFX are generated (needs a credit quote).
Honesty: slope chart shows only the two sourced endpoints (no invented curve); the time axis has no values; the release is marked "(recreated)".

## v2 (owner note 2026-12-13: text spilling out of stickers/circles, uneven spacing; recurring since v012)
Engine fix: `src/math/TextFit.tsx` (`measureText`, `FitText`), `CircledText`; Stamp, Sticky, Headline, Chapter pill, KeyPoint underline and DigitField labels now size from measured text. Rule added to the director skill (step 4c), the engine README and memory.
Act 1 text-fit pass on full-res stills: who-cards widened (text box 132 px, one-word lines gone); "who paid?" circle sized from the text; SOLD signs moved in front of their own houses (were hidden behind the next house); "#1 of 18" moved clear of the Australia label; chart subtitle shortened; chart moved below the page heading. No `[FitText] does not fit` warnings in the render log.
