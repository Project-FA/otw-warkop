#!/usr/bin/env python3
"""
mix.py - Gated-RMS audio mixer for cartoon-audio-short.

Usage:
    python3 mix.py voice.mp3 music.wav sfx.wav [--out mix_raw.wav] [--sr 48000]

Sets:
  - voice: unchanged (baseline level)
  - music: exactly 50% of voice's gated RMS (-6.0 dB)
  - sfx:   50% of voice's gated RMS (-6.0 dB), with peaks capped at 0.7x voice peak
           (linear gain reduced further if needed so no SFX hit pokes out)

No ducking or compression is applied so the ratio stays fixed.
Writes 16-bit PCM WAV (default: mix_raw.wav, consumed by finish.sh).
"""

import argparse
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np


def load_audio(path: str, sr: int = 48000) -> np.ndarray:
    """Decode any audio file to float32 stereo numpy array shaped (N, 2) via ffmpeg."""
    cmd = [
        "ffmpeg", "-v", "error",
        "-i", path,
        "-ar", str(sr),
        "-ac", "2",
        "-f", "f32le",
        "-",
    ]
    res = subprocess.run(cmd, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed reading {path}: {res.stderr.decode(errors='ignore').strip()}")
    data = np.frombuffer(res.stdout, dtype=np.float32)
    if data.size == 0:
        return np.zeros((0, 2), dtype=np.float32)
    return data.reshape(-1, 2).copy()


def gated_rms(x: np.ndarray, sr: int = 48000, window_ms: float = 50.0, rel_db: float = -25.0) -> float:
    """Compute gated RMS over short windows (excluding silence below rel_db of peak window)."""
    if x.size == 0:
        return 0.0
    mono = np.mean(x, axis=1)
    win = max(1, int(sr * window_ms / 1000.0))
    n_win = len(mono) // win
    if n_win == 0:
        return float(np.sqrt(np.mean(mono ** 2)))
    frames = mono[: n_win * win].reshape(n_win, win)
    win_rms = np.sqrt(np.mean(frames ** 2, axis=1))
    max_rms = float(np.max(win_rms))
    if max_rms <= 1e-9:
        return 0.0
    thresh = max_rms * (10.0 ** (rel_db / 20.0))
    active = win_rms[win_rms >= thresh]
    if active.size == 0:
        return max_rms
    return float(np.sqrt(np.mean(active ** 2)))


def to_db(val: float) -> float:
    return 20.0 * math.log10(max(val, 1e-12))


def fit_length(x: np.ndarray, n: int) -> np.ndarray:
    if len(x) >= n:
        return x[:n]
    out = np.zeros((n, 2), dtype=np.float32)
    out[: len(x)] = x
    return out


def save_wav_i16(path: str, x: np.ndarray, sr: int = 48000) -> None:
    clipped = np.clip(x, -1.0, 1.0)
    pcm = (clipped * 32767.0).astype("<i2")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main() -> int:
    parser = argparse.ArgumentParser(description="Lock music & SFX to 50% (-6 dB) of voice gated RMS.")
    parser.add_argument("voice", help="Voiceover audio file (unchanged)")
    parser.add_argument("music", help="Music bed WAV file")
    parser.add_argument("sfx", help="SFX stem WAV file")
    parser.add_argument("--out", default="mix_raw.wav", help="Output WAV path (default: mix_raw.wav)")
    parser.add_argument("--sr", type=int, default=48000, help="Sample rate (default: 48000)")
    args = parser.parse_args()

    voice = load_audio(args.voice, args.sr)
    if len(voice) == 0:
        print("Error: voice file is empty.", file=sys.stderr)
        return 1

    target_len = len(voice)
    music = fit_length(load_audio(args.music, args.sr), target_len)
    sfx = fit_length(load_audio(args.sfx, args.sr), target_len)

    v_rms = gated_rms(voice, args.sr)
    v_peak = float(np.max(np.abs(voice)))
    if v_rms <= 1e-9:
        print("Error: voice track appears silent.", file=sys.stderr)
        return 1

    # Music: exactly 50% (-6.02 dB) of voice gated RMS
    m_rms = gated_rms(music, args.sr)
    if m_rms > 1e-9:
        m_gain = (0.5 * v_rms) / m_rms
        music_out = music * m_gain
    else:
        music_out = music
        m_gain = 0.0

    # SFX: 50% of voice gated RMS, capped so peak <= 0.7 * voice peak
    s_rms = gated_rms(sfx, args.sr)
    s_peak = float(np.max(np.abs(sfx)))
    if s_rms > 1e-9:
        s_gain = (0.5 * v_rms) / s_rms
        if s_peak * s_gain > 0.7 * v_peak and s_peak > 1e-9:
            s_gain = (0.7 * v_peak) / s_peak
        sfx_out = sfx * s_gain
    else:
        sfx_out = sfx
        s_gain = 0.0

    mix = voice + music_out + sfx_out

    # Prevent digital clipping with a single linear gain only (no compression/ducking)
    mix_peak = float(np.max(np.abs(mix)))
    master_gain = 1.0
    if mix_peak > 0.99:
        master_gain = 0.99 / mix_peak
        mix = mix * master_gain

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    save_wav_i16(str(out_path), mix, args.sr)

    m_out_rms = gated_rms(music_out, args.sr)
    s_out_rms = gated_rms(sfx_out, args.sr)
    s_out_peak = float(np.max(np.abs(sfx_out)))

    print(f"wrote {out_path} ({target_len / args.sr:.2f}s @ {args.sr} Hz)")
    print(f"  voice : gated RMS {to_db(v_rms):6.1f} dBFS | peak {to_db(v_peak):6.1f} dBFS")
    if m_rms > 1e-9:
        print(f"  music : {to_db(m_out_rms / v_rms):+5.1f} dB vs voice (gain {m_gain:.3f}x)")
    else:
        print("  music : silent")
    if s_rms > 1e-9:
        peak_ratio = s_out_peak / v_peak if v_peak > 0 else 0.0
        print(f"  sfx   : {to_db(s_out_rms / v_rms):+5.1f} dB vs voice | peak {peak_ratio:.2f}x voice peak (gain {s_gain:.3f}x)")
    else:
        print("  sfx   : silent")
    if master_gain < 1.0:
        print(f"  master: linear gain {to_db(master_gain):+.1f} dB to avoid clipping")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
