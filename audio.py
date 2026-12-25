#!/usr/bin/env python3
"""
Synthesized comedy music bed + SFX stems for "Ilusi OTW — Warkop Malam" (77.33 s).
Writes ONLY music.wav and sfx.wav (mix.py locks them to -6.0 dB vs voice.wav).
"""
import math
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 77.33
N = int(round(DUR * SR))

def save_wav(path, x):
    x = np.clip(x, -0.99, 0.99)
    if x.ndim == 1:
        x = np.column_stack([x, x])
    pcm = (x * 32767.0).astype("<i2")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

def env(n, a=0.01, r=0.1):
    t = np.linspace(0, 1, n, endpoint=False)
    e = np.ones(n)
    na = max(1, int(a * SR))
    nr = max(1, int(r * SR))
    if na < n:
        e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] = np.minimum(e[-nr:], np.linspace(1, 0, nr))
    return e

def add_sig(buf, t0, sig, gain=1.0):
    i0 = int(t0 * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    n = min(len(sig), len(buf) - i0)
    buf[i0:i0 + n] += sig[:n] * gain

# ---------- 1. Music bed (light quirky comedy pluck + bass loop) ----------
# Stops at the twist/empty table (57.63s - 60.50s), gentle quirky comeback on Dani reveal!
music = np.zeros(N, dtype=np.float32)
bpm = 122.0
beat = 60.0 / bpm
# C major / A minor playful progression
chords = [
    [261.63, 329.63, 392.00], # C
    [220.00, 261.63, 329.63], # Am
    [349.23, 440.00, 523.25], # F
    [392.00, 493.88, 587.33], # G
]
bass_notes = [130.81, 110.00, 174.61, 196.00]
melody = [0, 2, 1, 2, 0, 1, 2, 1]

t_cur = 0.0
step = 0
while t_cur < DUR - 0.1:
    # Stop music completely on empty table sting!
    if 57.55 <= t_cur <= 60.45:
        t_cur += beat * 0.5
        step += 1
        continue
    bar = (step // 8) % len(chords)
    chord = chords[bar]
    # Bass on quarter beats
    if step % 2 == 0:
        bn = bass_notes[bar]
        dn = int(beat * 0.8 * SR)
        tt = np.arange(dn) / SR
        bs = (np.sin(2 * math.pi * bn * tt) + 0.25 * np.sin(4 * math.pi * bn * tt)) * np.exp(-tt * 4.5)
        add_sig(music, t_cur, bs, 0.28)
    # Pluck melody on eighth notes
    note = chord[melody[step % 8]]
    if t_cur >= 27.4 and t_cur < 35.6:
        note *= 1.06 # slightly tense during panic
    dn = int(beat * 0.45 * SR)
    tt = np.arange(dn) / SR
    pl = (np.sin(2 * math.pi * note * tt) + 0.3 * np.sin(6 * math.pi * note * tt)) * np.exp(-tt * 10.0)
    add_sig(music, t_cur, pl, 0.16)
    t_cur += beat * 0.5
    step += 1

# Soft fade out at very end
fade_n = int(1.2 * SR)
music[-fade_n:] *= np.linspace(1, 0, fade_n)

# ---------- 2. SFX cues (frame / 30.0) ----------
sfx = np.zeros(N, dtype=np.float32)
rng = np.random.default_rng(42)

def whoosh(t0, dur=0.22, gain=0.35):
    dn = int(dur * SR)
    tt = np.arange(dn) / SR
    nz = rng.normal(0, 1, dn).astype(np.float32)
    # simple moving average sweep feel
    k = np.sin(math.pi * tt / dur) ** 1.5
    sig = np.convolve(nz, np.ones(16) / 16, mode="same") * k
    add_sig(sfx, t0, sig, gain)

def ding(t0, freq=1200, dur=0.28, gain=0.35):
    dn = int(dur * SR)
    tt = np.arange(dn) / SR
    sig = (np.sin(2 * math.pi * freq * tt) + 0.4 * np.sin(2 * math.pi * freq * 1.5 * tt)) * np.exp(-tt * 9.0)
    add_sig(sfx, t0, sig, gain)

def spritz(t0, dur=0.14, gain=0.32):
    dn = int(dur * SR)
    tt = np.arange(dn) / SR
    nz = rng.normal(0, 1, dn).astype(np.float32)
    hp = nz - np.convolve(nz, np.ones(6) / 6, mode="same")
    sig = hp * np.exp(-tt * 18.0)
    add_sig(sfx, t0, sig, gain)

def thud(t0, freq=85, dur=0.55, gain=0.65):
    dn = int(dur * SR)
    tt = np.arange(dn) / SR
    f_sweep = freq * np.exp(-tt * 2.5)
    sig = np.sin(2 * math.pi * np.cumsum(f_sweep) / SR) * np.exp(-tt * 5.0)
    add_sig(sfx, t0, sig, gain)

def ring(t0, dur=0.85, gain=0.28):
    dn = int(dur * SR)
    tt = np.arange(dn) / SR
    sig = (np.sin(2 * math.pi * 880 * tt) + np.sin(2 * math.pi * 1175 * tt)) * (0.5 + 0.5 * np.sin(2 * math.pi * 18 * tt)) * env(dn, 0.02, 0.08)
    add_sig(sfx, t0, sig, gain)

# Place SFX locked to shot frames (frame / 30)
for f in [115, 250, 389, 900, 1069, 1257, 1549, 1628, 1971]:
    whoosh(f / 30.0, 0.22, 0.30)

ding(435 / 30.0, 1180, 0.28, 0.34)   # "Bro, di mana?"
ding(505 / 30.0, 1480, 0.24, 0.32)   # "OTW nih!"
thud(825 / 30.0, 110, 0.45, 0.55)    # Mode panik aktif!
for pf in [985, 1002, 1018, 1034, 1050]:
    spritz(pf / 30.0, 0.14, 0.36)    # 5x perfume spray!
ding(1170 / 30.0, 1420, 0.22, 0.30)  # "Macet lampu merah!"
ding(1345 / 30.0, 1460, 0.22, 0.30)  # "Aman, udah kelihatan!"
thud(1729 / 30.0, 68, 0.9, 0.72)     # STING! Empty table reveal!
ding(1840 / 30.0, 1180, 0.24, 0.30)  # "Bro, lu di mana?"
ring(1898 / 30.0, 0.85, 0.32)        # Video call ring!
ring(1930 / 30.0, 0.75, 0.30)
ding(2225 / 30.0, 1520, 0.26, 0.34)  # Final chat bubble
thud(2285 / 30.0, 95, 0.4, 0.45)     # Final punchline hit!

save_wav("music.wav", music)
save_wav("sfx.wav", sfx)
print("wrote music.wav and sfx.wav")
