# v017 L015: the railway-PA announcement (separate take, not the narrator)

Script line (locked): "Kisi bhi lawaris vastu ko haath na lagaayein." Do not touch any unattended object.

## Delivery
Indian Railways station-PA style: one neutral, measured announcer voice, flat cadence, every word evenly weighted, a small pause between the Hindi and the English. Not acted, not dramatic: the point is that it is background noise every Indian has heard a thousand times.

## Voice (suggested)
- **First choice: Tarini** (`QiGhxGhr44659oVGztGT`, ElevenLabs voice library, Hindi female, "clear, composed, dependable", institutional). The classic station announcement is a calm female voice, and Tarini reads both Hindi and Indian English.
- Backup: Saavi (`OP5vxfGxDNd8hPMI3Vsa`, Hindi female announcer, "authoritative, dignified").
- Library voices must be added to the account's My Voices once before the API can use them.

## Text sent to ElevenLabs
Hindi in Devanagari (better pronunciation than romanised), then English, same voice, one take:

    किसी भी लावारिस वस्तु को हाथ न लगाएं। ... Do not touch any unattended object.

Model `eleven_multilingual_v2` (best Hindi), stability ~0.75 (flat), style 0, speed ~0.92. About 75 characters ≈ 75-80 credits.
Captions / on-screen text use the script's romanised Hindi + the English line.

## Sound (free, ffmpeg, no credits)
1. Station chime first: three soft sine tones (the "ding-dong-ding" PA prompt), ~1.6 s.
2. Voice through a PA chain: band-pass ~300-3,400 Hz, light saturation, big-hall reverb (aecho, ~0.4 s tail), a faint crackle/hiss bed under it.
3. Output `engine/public/voice/v017/L015.mp3` + `L015.words.json` (word timings from the take), so the engine treats it like any other line.
