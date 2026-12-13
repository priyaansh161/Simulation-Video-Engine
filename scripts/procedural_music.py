"""Free, code-made background beds (no credits, no copyright claims: we own every sample).

Usage: python procedural_music.py <style> <bars> <out.mp3> [--bpm N] [--seed N]
Styles: pulse, casefile, arpdrive (owner pick), newsroom (owner pick, 106 BPM), undertow (rolling bass),
        mallets (marimba ostinato), strings (cinematic spiccato). Older notes: pulse (sub-bass + ticking hats), casefile (piano + plucks),
        arpdrive (fast synth arpeggio over a drone, slowly opening), newsroom (warm, busy hats).
Bars are 4/4; the file loops cleanly (length = whole bars, no fades unless --fade).
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
# A minor loop: Am - F - C - G (root, third, fifth as MIDI notes)
CHORDS = [(45, 48, 52), (41, 45, 48), (48, 52, 55), (43, 47, 50)]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, cut, order=2):
    b, a = butter(order, min(cut, SR / 2 - 100) / (SR / 2), "low")
    return lfilter(b, a, x)


def hp(x, cut, order=2):
    b, a = butter(order, cut / (SR / 2), "high")
    return lfilter(b, a, x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    e = np.exp(-t * decay)
    a = int(attack * SR)
    if a > 0:
        e[:a] *= np.linspace(0, 1, a)
    return e


def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    return 2 * ((t * f * (1 + detune)) % 1.0) - 1


def place(buf, sig, start):
    s = int(start * SR)
    e = min(len(buf), s + len(sig))
    if s < len(buf):
        buf[s:e] += sig[: e - s]


def kick(n=int(0.35 * SR)):
    t = np.arange(n) / SR
    f = 45 + 75 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat(rng, length=0.06, decay=70):
    n = int(length * SR)
    return hp(rng.standard_normal(n), 7000) * env(n, 0.001, decay)


def tick(freq=2200, length=0.03):
    n = int(length * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 220)


def sub(m, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, 0.006, 3.5)


def pad(chord, length, cut=700):
    n = int(length * SR)
    x = sum(saw(hz(m + 12), n, d) for m in chord for d in (-0.004, 0.004))
    x = lp(x, cut) / (len(chord) * 2)
    fade = int(0.25 * SR)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x


def synth_note(m, length, cut, decay=6.0):
    n = int(length * SR)
    x = 0.6 * saw(hz(m), n) + 0.4 * np.sign(np.sin(2 * np.pi * hz(m) * np.arange(n) / SR))
    return lp(x, cut) * env(n, 0.003, decay)


def piano(m, length, decay=3.0):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * decay * k) / k for k in range(1, 6))
    return lp(x, 2400) * env(n, 0.004, 0.0)


def pluck(m, length, rng):
    """Karplus-Strong string pluck."""
    n = int(length * SR)
    p = int(SR / hz(m))
    buf = rng.uniform(-1, 1, p)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out


def render(style, bars, bpm, seed, loop=False):
    rng = np.random.default_rng(seed)
    beat = 60.0 / bpm
    s16 = beat / 4
    total = bars * 4 * beat
    n = int(total * SR) + SR  # tail, wrapped back for a clean loop
    drums, music, kicks = np.zeros(n), np.zeros(n), np.zeros(n)

    for bar in range(bars):
        chord = CHORDS[bar % 4]
        t0 = bar * 4 * beat
        grow = bar / max(1, bars - 1)  # 0 -> 1 across the file
        if loop:  # rise and fall so the end meets the start (house beds)
            grow = 1 - abs(2 * bar / max(1, bars - 1) - 1)

        if style == "pulse":
            place(music, 0.22 * pad(chord, 4 * beat, 500), t0)
            for b in range(4):
                place(kicks, 0.9 * kick(), t0 + b * beat)
            for s in range(16):
                acc = 1.0 if s % 4 == 2 else 0.45
                place(drums, 0.10 * acc * hat(rng), t0 + s * s16)
                if s % 2 == 1:
                    place(drums, 0.05 * tick(2400 if s % 4 == 1 else 1800), t0 + s * s16)
                if s % 2 == 0:
                    place(music, 0.55 * sub(chord[0] - 12, 2 * s16), t0 + s * s16)

        elif style == "casefile":
            place(music, 0.12 * pad(chord, 4 * beat, 400), t0)
            figure = [0, 2, 1, 2, 0, 2, 1, 2]
            for i, k in enumerate(figure):
                m = chord[k] + 12 + (12 if k == 2 and i % 4 == 1 else 0)
                place(music, 0.20 * piano(m, 2 * s16 * 1.8), t0 + i * 2 * s16)
            for b in range(4):
                place(music, 0.30 * pluck(chord[0], beat * 0.9, rng), t0 + b * beat)
                if b in (1, 3):
                    place(drums, 0.10 * hp(rng.standard_normal(int(0.05 * SR)), 2500) * env(int(0.05 * SR), 0.001, 90), t0 + b * beat)
                if b in (0, 2):
                    place(kicks, 0.6 * kick(), t0 + b * beat)
            for s in range(16):
                place(drums, (0.05 if s % 2 else 0.03) * hat(rng, 0.04, 90), t0 + s * s16)

        elif style == "arpdrive":
            place(music, 0.18 * pad(chord, 4 * beat, 600 + 600 * grow), t0)
            place(music, 0.45 * sub(chord[0] - 12, 4 * beat) , t0)
            notes = [chord[0], chord[1], chord[2], chord[0] + 12]
            for s in range(16):
                m = notes[s % 4] + 12
                cut = 700 + 2600 * grow + (500 if s % 4 == 0 else 0)
                place(music, 0.13 * synth_note(m, s16 * 1.1, cut, 9), t0 + s * s16)
            if bar >= bars // 4:
                for b in range(4):
                    place(kicks, 0.7 * kick(), t0 + b * beat)
                for s in range(16):
                    if s % 2 == 1:
                        place(drums, 0.06 * hat(rng), t0 + s * s16)

        elif style == "newsroom":
            place(music, 0.16 * pad(chord, 4 * beat, 900), t0)
            for i, k in enumerate([0, 2, 1, 2]):
                place(music, 0.14 * piano(chord[k] + 24, beat * 1.5, 2.2), t0 + i * beat + (s16 * 0.4 if i % 2 else 0))
            for b in range(4):
                place(music, 0.5 * sub(chord[0] - 12 if b % 2 == 0 else chord[2] - 24, beat * 0.9), t0 + b * beat)
                if b in (0, 2):
                    place(kicks, 0.6 * kick(), t0 + b * beat + (s16 if b == 2 else 0))
                if b in (1, 3):
                    place(drums, 0.09 * lp(hp(rng.standard_normal(int(0.12 * SR)), 1800), 6000) * env(int(0.12 * SR), 0.002, 30), t0 + b * beat)
            for s in range(16):
                swing = s16 * 0.12 if s % 2 else 0
                place(drums, (0.06 if s % 4 == 2 else 0.035) * hat(rng, 0.05, 60), t0 + s * s16 + swing)
        elif style == "undertow":
            # rolling offbeat bass like a train under the floor, soft shaker, distant pad
            place(music, 0.14 * pad(chord, 4 * beat, 450), t0)
            roll = [0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1]
            for s, on in enumerate(roll):
                if on:
                    cut = 280 + 420 * (0.5 + 0.5 * np.sin(2 * np.pi * (bar * 16 + s) / 64))
                    place(music, 0.42 * synth_note(chord[0] - 12 + (7 if s in (6, 14) else 0), s16 * 0.9, cut, 14), t0 + s * s16)
                place(drums, (0.05 if s % 4 == 2 else 0.028) * hat(rng, 0.07, 45), t0 + s * s16)
            if bar % 2 == 1 or bar >= bars // 2:
                for b in range(4):
                    place(kicks, 0.5 * kick(), t0 + b * beat)

        elif style == "mallets":
            # wooden mallet ostinato (marimba-like), syncopated, over a low drone
            place(music, 0.16 * pad(chord, 4 * beat, 500), t0)
            place(music, 0.40 * sub(chord[0] - 12, 4 * beat), t0)
            pattern = [0, None, 2, 1, None, 2, 0, None, 1, 2, None, 0, 2, None, 1, 2]
            for s, k in enumerate(pattern):
                if k is None:
                    continue
                m = chord[k] + 24
                nn = int(s16 * 2 * SR)
                t = np.arange(nn) / SR
                f = hz(m)
                x = (np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 30)
                     + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60))
                place(music, 0.16 * x, t0 + s * s16)
            for s in range(16):
                if s % 2 == 1:
                    place(drums, 0.035 * hat(rng, 0.04, 90), t0 + s * s16)
            if bar >= bars // 4:
                for b in (0, 2):
                    place(kicks, 0.45 * kick(), t0 + b * beat)

        elif style == "strings":
            # cinematic pulsing string ostinato (spiccato 8ths) over a long low cello
            for v, m in enumerate((chord[0] - 12, chord[0])):
                nn = int(4 * beat * SR)
                x = sum(saw(hz(m), nn, d) for d in (-0.003, 0.0, 0.003)) / 3
                x = lp(x, 500) * env(nn, 0.3, 0.15)
                place(music, (0.18 if v == 0 else 0.10) * x, t0)
            for e in range(8):
                for k, m in enumerate((chord[1] + 12, chord[2] + 12, chord[0] + 24)):
                    nn = int(beat / 2 * SR)
                    x = sum(saw(hz(m), nn, d) for d in (-0.005, 0.0, 0.005)) / 3
                    acc = 1.0 if e % 2 == 0 else 0.7
                    place(music, 0.07 * acc * lp(x, 1400 + 800 * grow) * env(nn, 0.012, 7), t0 + e * beat / 2)
            if bar >= bars // 2:
                for b in range(4):
                    place(drums, 0.05 * lp(rng.standard_normal(int(0.4 * SR)), 180) * env(int(0.4 * SR), 0.002, 8), t0 + b * beat)
                for s in range(16):
                    if s % 2 == 1:
                        place(drums, 0.03 * hat(rng, 0.05, 70), t0 + s * s16)

        else:
            raise SystemExit(f"unknown style {style}")

    # sidechain: duck the music under each kick so the pulse breathes
    kenv = np.abs(kicks)
    kenv = lfilter([1 - 0.9995], [1, -0.9995], kenv) * 25
    duck = 1 - 0.45 * np.clip(kenv, 0, 1)
    mix = kicks + drums * (0.8 + 0.2 * duck) + music * duck

    # wrap the tail into the start so the file loops with no click
    L = int(total * SR)
    out = mix[:L].copy()
    out[: n - L] += mix[L:]
    out = np.tanh(1.2 * out)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.9


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("style")
    ap.add_argument("bars", type=int)
    ap.add_argument("out")
    ap.add_argument("--bpm", type=float)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--fade", action="store_true", help="fade in/out (for listening samples)")
    ap.add_argument("--loop", action="store_true", help="house bed: filter rises and falls so the loop is seamless")
    a = ap.parse_args()
    bpm = a.bpm or {"pulse": 122, "casefile": 110, "arpdrive": 118, "newsroom": 106, "undertow": 124, "mallets": 112, "strings": 120}[a.style]
    x = render(a.style, a.bars, bpm, a.seed, a.loop)
    if a.fade:
        f = int(1.0 * SR)
        x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f)
    st = np.stack([x, np.roll(x, int(0.012 * SR)) * 0.96], axis=1)  # slight width
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "bed.wav"
        wavfile.write(w, SR, (st * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                        "-ar", "44100", "-b:a", "192k", a.out], check=True)
    print(f"[OK] {a.out}  {a.style} {bpm:.0f} BPM, {a.bars} bars = {a.bars * 4 * 60 / bpm:.1f} s")


if __name__ == "__main__":
    main()
