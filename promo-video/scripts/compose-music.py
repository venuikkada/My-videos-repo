"""
Original soundtrack for the #wood solutions promo — composed in code.

95 BPM, F minor, progression Fm - Db - Ab - Eb. Every hit sits on the same
beat grid as the video (src/timing.ts), so the visuals and music line up:

  beats  0-32  energetic opening drop  (kick on 1 and the "and" of 3, claps on 2 & 4)
  beats 32-56  pumping chorus          (impact at the logo slam, kick on every beat)
  beats 56-64  rocket build-up         (no kick, filter sweep, snare roll, riser, gap)
  beats 64-96  big drop                (impact, full drums, hook melody, counter line)
  beat  96     final hit on the contact card, reverb tail to 62 s

Usage: python3 scripts/compose-music.py [out.wav]
Requires: numpy, scipy, pedalboard, pyloudnorm
"""
import sys
import numpy as np
import scipy.signal as sg
import pedalboard as pb
import pyloudnorm as pyln
import soundfile as sf

SR = 48000
BPM = 95
BEAT = 60 / BPM
DUR = 62.0
N = int(DUR * SR)
rng = np.random.default_rng(2026)


def S(beats):
    """Sample index of a beat position."""
    return int(round(beats * BEAT * SR))


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def bus():
    return np.zeros((N, 2), dtype=np.float64)


def place(dst, x, beat, gain=1.0, pan=0.0):
    """Add mono or stereo clip x into dst at beat."""
    i = S(beat)
    if i >= N:
        return
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.stack([x * l * 1.414, x * r * 1.414], 1)
    n = min(len(x), N - i)
    if i < 0:
        x = x[-i:]
        n = min(len(x), N)
        i = 0
    dst[i : i + n] += x[:n] * gain


def env_adsr(n, a, d, s, r, hold):
    """ADSR envelope; hold = note length in seconds (release starts after it)."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = t >= hold
    level_at_release = (s + (1 - s) * np.exp(-(hold - a) / max(d, 1e-4))) if hold > a else hold / max(a, 1e-4)
    e[rel] = level_at_release * np.exp(-(t[rel] - hold) / max(r, 1e-4) * 3)
    return e


def saw(f, n, ph0=0.0):
    """Band-limited (PolyBLEP) sawtooth."""
    dt = f / SR
    ph = (ph0 + dt * np.arange(n)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    x = ph[m] / dt
    y[m] -= x + x - x * x - 1
    m = ph > 1 - dt
    x = (ph[m] - 1) / dt
    y[m] -= x * x + x + x + 1
    return y


def lp(x, fc, order=2):
    sos = sg.butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos")
    return sg.sosfilt(sos, x, axis=0)


def hp(x, fc, order=2):
    sos = sg.butter(order, fc, "high", fs=SR, output="sos")
    return sg.sosfilt(sos, x, axis=0)


def bp(x, lo, hi, order=2):
    sos = sg.butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos")
    return sg.sosfilt(sos, x, axis=0)


def sweep_filter(x, f_start, f_end, kind="low", block=512):
    """Time-varying filter (exponential cutoff sweep), mono or stereo."""
    y = np.zeros_like(x)
    nb = int(np.ceil(len(x) / block))
    zi = None
    for b in range(nb):
        u = b / max(nb - 1, 1)
        fc = f_start * (f_end / f_start) ** u
        if kind == "band":
            sos = sg.butter(2, [fc * 0.6, min(fc * 1.6, SR * 0.45)], "band", fs=SR, output="sos")
        else:
            sos = sg.butter(2, min(fc, SR * 0.45), kind, fs=SR, output="sos")
        seg = x[b * block : (b + 1) * block]
        if zi is None:
            zi = np.zeros((sos.shape[0], 2) + seg.shape[1:])
        out, zi = sg.sosfilt(sos, seg, axis=0, zi=zi)
        y[b * block : (b + 1) * block] = out
    return y


# ---------------------------------------------------------------- instruments
def kick(punch=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 46 + 120 * np.exp(-t * 32)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.0)
    click = hp(rng.standard_normal(n) * np.exp(-t * 420), 2000) * 0.5
    ramp = np.minimum(1, t / 0.0015)  # soft start: avoids inter-sample overshoot
    return np.tanh(1.8 * punch * (body + click * ramp)) * ramp * 0.95


def clap():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    e = np.zeros(n)
    for k, off in enumerate([0, 0.009, 0.018]):
        tt = t - off
        e += np.where(tt >= 0, np.exp(-np.clip(tt, 0, None) * 180), 0) * (0.8 if k < 2 else 1)
    e += np.where(t > 0.022, np.exp(-(t - 0.022) * 22), 0) * 0.6
    return bp(noise * e * np.minimum(1, t / 0.0006), 900, 5200) * 1.6


def snare(pitch=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * pitch * t) * np.exp(-t * 30)
    noise = bp(rng.standard_normal(n), 1500, 9000) * np.exp(-t * 22)
    return np.tanh(1.4 * (tone * 0.6 + noise)) * np.minimum(1, t / 0.0006)


def hat(open_=False):
    n = int((0.35 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    x = hp(rng.standard_normal(n) * np.minimum(1, t / 0.0005), 7000) * np.exp(-t * (9 if open_ else 60))
    return x * 1.15


def shaker():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.012)
    return bp(rng.standard_normal(n), 4000, 12000) * a * np.exp(-t * 45) * 0.5


def crash(length=2.4):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = hp(rng.standard_normal((n, 2)) * np.minimum(1, t / 0.002)[:, None], 3500) * np.exp(-t * 1.9)[:, None]
    metal = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in [3120, 4470, 5810, 7230, 8920]) * np.exp(-t * 2.5)
    return x * 0.6 + metal[:, None] * 0.05


def impact():
    n = int(2.6 * SR)
    t = np.arange(n) / SR
    f = 34 + 60 * np.exp(-t * 6)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    hit = lp(rng.standard_normal(n), 900) * np.exp(-t * 9) * 0.8
    x = np.tanh(1.5 * (boom + hit)) * np.minimum(1, t / 0.003)
    return np.stack([x, x], 1) * 0.9 + crash(2.6) * 0.55


def whoosh(length_beats=0.75, up=True):
    n = S(length_beats)
    x = rng.standard_normal((n, 2))
    x = sweep_filter(x, 500 if up else 6000, 6000 if up else 500, "band")
    u = np.linspace(0, 1, n)
    e = (u**2.2) * (1 - np.clip((u - 0.93) / 0.07, 0, 1))
    pan = np.stack([1 - u * 0.6, 0.4 + u * 0.6], 1)
    return x * e[:, None] * pan * 1.4


def riser(length_beats, f0=250, f1=9000):
    n = S(length_beats)
    u = np.linspace(0, 1, n)
    noise = sweep_filter(rng.standard_normal((n, 2)), f0, f1, "band")
    tone_f = 180 * (8 ** u)
    tone = np.sin(2 * np.pi * np.cumsum(tone_f) / SR) * 0.12
    e = u**2.4
    return (noise * 1.2 + tone[:, None]) * e[:, None]


def tick():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 1760 * t) + 0.6 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 45)
    return x * 0.5


def rumble(length_beats):
    n = S(length_beats)
    u = np.linspace(0, 1, n)
    brown = np.cumsum(rng.standard_normal(n))
    brown = hp(brown - np.mean(brown), 20)
    brown /= np.max(np.abs(brown)) + 1e-9
    low = lp(brown, 180)
    roar = bp(rng.standard_normal(n), 250, 2500) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 13))
    x = low * 2.2 * (0.3 + 0.7 * u) + roar * 0.25 * u**1.5
    return np.stack([x, x], 1)


def sub(note, beats, drive=1.6):
    dur = beats * BEAT
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    f = mtof(note)
    x = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    x = np.tanh(drive * x) / np.tanh(drive)
    return x * env_adsr(n, 0.004, 0.3, 0.85, 0.05, dur)


def basses(note, beats, gain=1.0):
    """Deep sine sub (one octave down) + a filtered saw mid-bass you can hear on phone speakers."""
    deep = sub(note - 12, beats, drive=1.2) * 0.75
    dur = beats * BEAT
    n = int((dur + 0.08) * SR)
    mid = saw(mtof(note), n, 0.0) + 0.5 * saw(mtof(note) * 2 ** (7 / 1200), n, 0.3)
    mid = lp(np.tanh(1.5 * mid), 650) * env_adsr(n, 0.004, 0.25, 0.7, 0.05, dur) * 0.55
    m = min(len(deep), len(mid))
    return (deep[:m] + mid[:m]) * gain


def pluck(note, beats, bright=1.0):
    dur = beats * BEAT
    n = int((dur + 0.6) * SR)
    t = np.arange(n) / SR
    f0 = mtof(note)
    out = np.zeros((n, 2))
    for ch, det in enumerate([1.0, 2 ** (7 / 1200)]):
        f = f0 * det
        kmax = int(min(32, 16000 / f))
        x = np.zeros(n)
        for k in range(1, kmax + 1):
            x += np.sin(2 * np.pi * f * k * t + k * 0.7) / k * np.exp(-t * (3.0 + 1.1 * k / bright))
        out[:, ch] = x
    e = np.minimum(1, t / 0.002) * np.where(t < dur, 1.0, np.exp(-(t - dur) * 14))
    return out * e[:, None] * 0.6


def lead_saw(note, beats, cutoff=3800):
    dur = beats * BEAT
    n = int((dur + 0.25) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.18) / 0.2, 0, 1)
    f = mtof(note) * vib
    l = saw(f[0] * 2 ** (-8 / 1200), n, rng.random())
    r = saw(f[0] * 2 ** (8 / 1200), n, rng.random())
    x = np.stack([l, r], 1)
    x = lp(x, cutoff)
    return x * env_adsr(n, 0.008, 0.15, 0.8, 0.12, dur)[:, None] * 0.35


_chord_cache: dict = {}


def supersaw(notes, beats, cutoff=6500, a=0.006, d=0.35, s=0.75, r=0.3, voices=7, detune=0.16):
    key = (tuple(notes), round(beats, 3), cutoff, a, d, s, r)
    if key in _chord_cache:
        return _chord_cache[key]
    dur = beats * BEAT
    n = int((dur + r + 0.05) * SR)
    out = np.zeros((n, 2))
    for note in notes:
        f0 = mtof(note)
        for v in range(voices):
            p = v / (voices - 1) * 2 - 1
            y = saw(f0 * 2 ** (p * detune / 12), n, rng.random())
            pan = p * 0.85
            out[:, 0] += y * np.cos((pan + 1) * np.pi / 4)
            out[:, 1] += y * np.sin((pan + 1) * np.pi / 4)
    out = lp(out, cutoff)
    out = hp(out, 140)
    out *= env_adsr(n, a, d, s, r, dur)[:, None] / (len(notes) * voices) * 2.2
    _chord_cache[key] = out
    return out


# ---------------------------------------------------------------- harmony
CHORDS = {
    "Fm": [53, 60, 65, 68, 72],
    "Db": [49, 56, 61, 65, 68],
    "Ab": [56, 60, 63, 68, 72],
    "Eb": [51, 58, 63, 67, 70],
}
ROOT = {"Fm": 41, "Db": 37, "Ab": 44, "Eb": 39}
PROG = ["Fm", "Db", "Ab", "Eb"]

# Hook melody (bar-in-cycle, start beat, length beats, midi)
HOOK = [
    [(0, 0.5, 72), (0.75, 0.25, 68), (1.5, 0.5, 72), (2.5, 0.5, 75), (3, 0.5, 72), (3.5, 0.5, 70)],
    [(0, 0.75, 68), (0.75, 0.25, 65), (1.5, 0.5, 68), (2.5, 0.75, 73), (3.25, 0.25, 72), (3.5, 0.5, 68)],
    [(0, 0.5, 75), (0.75, 0.25, 72), (1.5, 0.5, 75), (2.5, 0.5, 77), (3, 0.5, 75), (3.5, 0.5, 72)],
    [(0, 0.75, 70), (0.75, 0.25, 67), (1.5, 0.5, 70), (2.5, 0.5, 75), (3, 0.25, 77), (3.25, 0.75, 79)],
]
HOOK_END = [(0, 0.75, 70), (0.75, 0.25, 67), (1.5, 0.5, 70), (2.5, 0.5, 75), (3, 1.0, 72)]
STAB_RHYTHM = [(0, 0.6), (1.5, 0.45), (2.5, 0.45), (3.25, 0.3)]

drums = bus()
claps = bus()
bass = bus()
chords = bus()
lead = bus()
arp = bus()
fx = bus()
kicks: list[float] = []  # for sidechain


def add_kick(b, punch=1.0, gain=1.0):
    place(drums, kick(punch), b, gain)
    kicks.append(b)


# ---------------------------------------------------------------- A: opening drop (beats 0-32)
place(fx, impact(), 0, 0.55)
for bar in range(8):
    b0 = bar * 4
    ch = PROG[bar % 4]
    last = bar == 7
    add_kick(b0)
    add_kick(b0 + 2.5, 0.9, 0.85)
    for c in (1, 3):
        place(claps, clap(), b0 + c, 0.55)
    for e in range(8):
        if not (last and e >= 6):
            place(drums, hat(), b0 + e * 0.5, 0.18 if e % 2 else 0.08, pan=0.3)
    # stabs + sub
    for st, ln in STAB_RHYTHM:
        if last and st >= 3:
            continue
        place(chords, supersaw(CHORDS[ch], ln, cutoff=5200, d=0.18, s=0.5, r=0.18), b0 + st, 0.7)
    place(bass, basses(ROOT[ch], 2.3), b0, 0.75)
    place(bass, basses(ROOT[ch], 1.4), b0 + 2.5, 0.65)
    # hook (bars 0-3 then 4-7 with an ending variation); octave layer in the 2nd half
    phrase = HOOK[bar % 4] if not (bar == 7) else HOOK_END
    for st, ln, m in phrase:
        place(lead, pluck(m, ln), b0 + st, 0.55)
        if bar >= 4:
            place(lead, pluck(m + 12, ln, 0.8), b0 + st, 0.2)
place(fx, crash(), 4, 0.35)  # the "#" ignites
for wb in (8, 16):  # scene cuts
    place(fx, whoosh(0.75), wb - 0.75, 0.35)
# build into the logo slam
for k, b in enumerate(np.arange(30, 32, 0.25)):
    place(drums, snare(1 + k * 0.03), b, 0.12 + k * 0.035)
place(fx, riser(4), 28, 0.35)
place(fx, crash(1.6)[::-1], 32 - 1.6 / BEAT, 0.35)  # reverse cymbal

# ---------------------------------------------------------------- B: chorus (beats 32-56)
place(fx, impact(), 32, 0.95)
place(fx, crash(), 32, 0.45)
for bar in range(8, 14):
    b0 = bar * 4
    ch = PROG[bar % 4]
    for q in range(4):
        add_kick(b0 + q, 1.0, 0.95)
        place(drums, hat(True), b0 + q + 0.5, 0.16, pan=-0.2)
    for c in (1, 3):
        place(claps, clap(), b0 + c, 0.6)
    for s16 in range(16):
        place(drums, shaker(), b0 + s16 * 0.25, 0.10 if s16 % 2 else 0.05, pan=0.35)
    place(chords, supersaw(CHORDS[ch], 4, cutoff=7000, a=0.01, d=0.6, s=0.85, r=0.2), b0, 0.85)
    for q in range(4):
        place(bass, basses(ROOT[ch], 0.85), b0 + q, 0.8)
    tones = sorted(CHORDS[ch])[-3:]
    tones = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[0] + 24]
    for e, idx in enumerate([0, 1, 2, 3, 2, 1, 2, 3]):
        place(arp, pluck(tones[idx], 0.4, 0.7), b0 + e * 0.5, 0.22, pan=(-0.4 if e % 2 else 0.4))
for wb in range(36, 56, 2):  # camera whips between services
    place(fx, whoosh(0.4), wb - 0.4, 0.13)

# ---------------------------------------------------------------- C: rocket build (beats 56-64)
build_chords = np.zeros((S(8) + SR, 2))
for k, ch in enumerate(["Ab", "Eb"]):
    place_x = supersaw(CHORDS[ch], 4, cutoff=12000, a=0.05, d=1.0, s=0.9, r=0.1)
    i = S(k * 4)
    build_chords[i : i + len(place_x)] += place_x[: len(build_chords) - i]
build_chords = sweep_filter(build_chords[: S(7.75)], 350, 9000, "low")
place(chords, build_chords, 56, 0.9)
for bar, ph in ((14, HOOK[2]), (15, HOOK[3])):
    for st, ln, m in ph:
        place(lead, lead_saw(m, ln, cutoff=1500 + (bar - 14) * 2500), bar * 4 + st, 0.6)
        place(lead, pluck(m, ln), bar * 4 + st, 0.35)
roll = list(np.arange(56, 60, 1.0)) + list(np.arange(60, 62, 0.5)) + list(np.arange(62, 63, 0.25)) + list(np.arange(63, 63.75, 0.125))
for k, b in enumerate(roll):
    place(drums, snare(1 + k * 0.012), b, 0.08 + 0.3 * (k / len(roll)) ** 1.5)
place(fx, rumble(8), 56, 0.32)
place(fx, riser(7.75, 200, 11000), 56, 0.5)
place(bass, basses(ROOT["Ab"], 3.8), 56, 0.35)
place(bass, basses(ROOT["Eb"], 3.6), 60, 0.4)
place(fx, crash(1.8)[::-1], 64 - 1.8 / BEAT - 0.25, 0.3)

# ---------------------------------------------------------------- D: big drop (beats 64-96)
place(fx, impact(), 64, 1.0)
place(fx, crash(), 64, 0.5)
place(fx, crash(), 80, 0.35)
for bar in range(16, 24):
    b0 = bar * 4
    ch = PROG[bar % 4]
    last = bar == 23
    add_kick(b0, 1.1)
    add_kick(b0 + 2.5, 0.95, 0.85)
    if not last:
        add_kick(b0 + 3.5, 0.7, 0.45)
    for c in (1, 3):
        place(claps, clap(), b0 + c, 0.65)
    for s16 in range(16):
        if last and s16 >= 12:
            continue
        place(drums, hat(s16 % 4 == 2), b0 + s16 * 0.25, (0.16 if s16 % 2 == 0 else 0.07), pan=0.25)
    for st, ln in STAB_RHYTHM:
        place(chords, supersaw(CHORDS[ch], ln, cutoff=7500, d=0.2, s=0.55, r=0.2), b0 + st, 0.85)
    place(bass, basses(ROOT[ch], 2.3), b0, 0.85)
    place(bass, basses(ROOT[ch], 1.4), b0 + 2.5, 0.75)
    phrase = HOOK[bar % 4] if bar != 23 else HOOK_END
    for st, ln, m in phrase:
        place(lead, pluck(m, ln, 1.1), b0 + st, 0.6)
        place(lead, lead_saw(m + 12, ln, cutoff=4200), b0 + st, 0.16 if bar < 20 else 0.26)
    if bar >= 20:  # counter line in the second half
        tones = sorted(CHORDS[ch])[-3:]
        for e, idx in enumerate([0, 1, 2, 1, 2, 0, 2, 1]):
            place(arp, pluck(tones[idx] + 12, 0.4, 0.7), b0 + e * 0.5, 0.18, pan=(-0.5 if e % 2 else 0.5))
for k, b in enumerate(np.arange(94, 96, 0.25)):  # fill into the final hit
    place(drums, snare(1 + k * 0.03), b, 0.1 + k * 0.03)
for i, b in enumerate(range(80, 86)):  # check badges
    place(fx, tick(), b, 0.3, pan=-0.3)
place(fx, whoosh(0.75), 86 - 0.75, 0.35)  # into the end card
place(fx, impact(), 86, 0.45)

# ---------------------------------------------------------------- E: final hit (beat 96 = 60.63 s)
place(fx, impact(), 96, 1.0)
place(fx, crash(3.0), 96, 0.5)
add_kick(96, 1.2)
place(chords, supersaw(CHORDS["Fm"], 2.0, cutoff=8000, a=0.004, d=0.9, s=0.5, r=0.6), 96, 1.0)
place(bass, basses(41, 2.0), 96, 0.9)
for m in (65, 72, 77):
    place(lead, pluck(m, 1.5, 1.2), 96, 0.45)

# ---------------------------------------------------------------- sidechain pump
gain = np.ones(N)
for kb in kicks:
    i = S(kb)
    deep = 32 <= kb < 56
    L = S(0.55 if deep else 0.42)
    floor = 0.18 if deep else 0.3
    u = np.linspace(0, 1, L)
    curve = floor + (1 - floor) * (np.sin(u * np.pi / 2) ** 1.6)
    n = min(L, N - i)
    gain[i : i + n] = np.minimum(gain[i : i + n], curve[:n])
gain = sg.sosfilt(sg.butter(1, 120, "low", fs=SR, output="sos"), gain)  # smooth clicks
chords *= gain[:, None]
arp *= (0.5 + 0.5 * gain)[:, None]
bass *= (0.35 + 0.65 * gain)[:, None]


# ---------------------------------------------------------------- effects + mix
def fxchain(x, board):
    return board(x.T.astype(np.float32), SR).T.astype(np.float64)


drums = fxchain(drums, pb.Pedalboard([pb.Compressor(threshold_db=-14, ratio=3, attack_ms=5, release_ms=80)]))
claps = fxchain(claps, pb.Pedalboard([pb.Reverb(room_size=0.45, damping=0.5, wet_level=0.22, dry_level=0.85, width=1.0)]))
chords = fxchain(chords, pb.Pedalboard([pb.Chorus(rate_hz=0.6, depth=0.15, mix=0.25), pb.Reverb(room_size=0.7, damping=0.4, wet_level=0.22, dry_level=0.9)]))
lead = fxchain(lead, pb.Pedalboard([pb.Delay(delay_seconds=BEAT * 0.75, feedback=0.28, mix=0.2), pb.Reverb(room_size=0.6, wet_level=0.2, dry_level=0.9)]))
arp = fxchain(arp, pb.Pedalboard([pb.Delay(delay_seconds=BEAT * 0.5, feedback=0.3, mix=0.25), pb.Reverb(room_size=0.5, wet_level=0.2, dry_level=0.85)]))
fx = fxchain(fx, pb.Pedalboard([pb.Reverb(room_size=0.85, damping=0.3, wet_level=0.3, dry_level=0.85, width=1.0)]))
bass = fxchain(bass, pb.Pedalboard([pb.LowpassFilter(cutoff_frequency_hz=1200)]))

mix = drums * 0.8 + claps * 1.05 + bass * 0.62 + chords * 1.35 + lead * 1.25 + arp * 1.0 + fx * 0.8

# fade out the reverb tail
fade_start = S(96) + int(0.9 * SR)
t = np.arange(N - fade_start) / SR
mix[fade_start:] *= (np.cos(np.clip(t / (N / SR - fade_start / SR), 0, 1) * np.pi / 2) ** 1.5)[:, None]
mix[:64] *= np.linspace(0, 1, 64)[:, None]

master = pb.Pedalboard([
    pb.HighpassFilter(cutoff_frequency_hz=28),
    pb.PeakFilter(cutoff_frequency_hz=85, gain_db=5.0, q=0.8),
    pb.PeakFilter(cutoff_frequency_hz=700, gain_db=-3.0, q=1.0),
    pb.HighShelfFilter(cutoff_frequency_hz=9000, gain_db=3.5, q=0.7),
    pb.Compressor(threshold_db=-16, ratio=2.2, attack_ms=12, release_ms=120),
])
mix = fxchain(mix, master)
meter = pyln.Meter(SR)
TARGET = -10.5  # LUFS: punchy but not squashed (platforms normalise to about -14)
mix *= 10 ** ((TARGET - meter.integrated_loudness(mix)) / 20)
# gentle peak control: soft-clip only the few peaks above -3 dBFS, then trim to -1 dBFS
th = 10 ** (-3 / 20)
over = np.abs(mix) > th
mix[over] = np.sign(mix[over]) * (th + (1 - th) * np.tanh((np.abs(mix[over]) - th) / (1 - th)))
mix *= min(1.0, 10 ** ((TARGET - meter.integrated_loudness(mix)) / 20))


def true_peak(x):
    return float(np.max(np.abs(sg.resample_poly(x, 4, 1, axis=0))))


# oversampled soft-limit, then trim so true peak <= -1 dBTP
up = sg.resample_poly(mix, 4, 1, axis=0)
th = 10 ** (-2.0 / 20)
over = np.abs(up) > th
up[over] = np.sign(up[over]) * (th + (1 - th) * np.tanh((np.abs(up[over]) - th) / (1 - th)))
mix = sg.resample_poly(up, 1, 4, axis=0)
mix *= min(1.0, 10 ** (-1.0 / 20) / true_peak(mix))

out = sys.argv[1] if len(sys.argv) > 1 else "public/music/wood-theme.wav"
sf.write(out, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"wrote {out}  loudness {meter.integrated_loudness(mix):.1f} LUFS  true peak {20*np.log10(true_peak(mix)):.1f} dBTP")
