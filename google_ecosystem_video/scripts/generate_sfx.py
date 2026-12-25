#!/usr/bin/env python3
"""Deterministic procedural SFX generator (48kHz, 16-bit stereo WAV) for Dark Gold Editorial HUD."""
from __future__ import annotations

import wave
from pathlib import Path
import numpy as np

SR = 48000
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "sfx"


def save_wav(name: str, stereo: np.ndarray) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(stereo, -0.99, 0.99)
    pcm = (clipped * 32767.0).astype(np.int16)
    out = OUT_DIR / name
    with wave.open(str(out), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Generated {out.name}: {len(pcm)/SR:.3f}s, {out.stat().st_size} bytes")


def make_whoosh() -> np.ndarray:
    """Silky cinematic filtered noise sweep for chapter transitions."""
    dur = 0.58
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float64)

    # Time-varying simple resonant bandpass via FFT chunking or overlapping sine carriers + envelope
    out_l = np.zeros(n)
    out_r = np.zeros(n)
    # Use smooth one-pole sweep filter
    y_lp = 0.0
    y_lp2 = 0.0
    y_hp = 0.0
    prev = 0.0
    for i in range(n):
        u = i / n
        cutoff = 180.0 + 1850.0 * (np.sin(np.pi * (u ** 0.85)) ** 1.4)
        a = min(0.95, 2.0 * np.pi * cutoff / SR)
        y_lp += a * (noise[i] - y_lp)
        y_lp2 += a * (y_lp - y_lp2)
        hp_a = 0.992
        y_hp = hp_a * (y_hp + y_lp2 - prev)
        prev = y_lp2
        env = np.sin(np.pi * u) ** 1.6
        pan = 0.35 + 0.3 * u
        out_l[i] = y_hp * env * (1.0 - pan * 0.5)
        out_r[i] = y_hp * env * (0.5 + pan * 0.5)

    # Add subtle tonal airy sweep
    freq = 95.0 + 190.0 * np.sin(np.pi * t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tonal = np.sin(phase) * (np.sin(np.pi * t / dur) ** 2.0) * 0.14
    stereo = np.stack([out_l * 1.15 + tonal, out_r * 1.15 + tonal], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    return stereo / peak * 0.68


def make_sub_hit() -> np.ndarray:
    """Deep cinematic sub-bass impact for shock ($60) and climax ($0)."""
    dur = 1.15
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Pitch drop 125Hz -> 38Hz
    freq = 38.0 + 87.0 * np.exp(-t * 9.5)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-t * 3.1)
    # Warm 2nd harmonic saturation
    harm = np.sin(phase * 2.0) * 0.22 * np.exp(-t * 6.5)
    # Soft punch transient
    rng = np.random.default_rng(7)
    punch_n = rng.standard_normal(n)
    punch = np.tanh(punch_n * 0.6) * np.exp(-t * 48.0) * 0.26
    # Low-pass punch gently
    lp = np.zeros(n)
    acc = 0.0
    for i in range(n):
        acc += 0.18 * (punch[i] - acc)
        lp[i] = acc

    sig = np.tanh((sub + harm + lp) * 1.35)
    # Tiny anti-click fade in/out
    fade_in = np.minimum(1.0, t / 0.004)
    fade_out = np.minimum(1.0, (dur - t) / 0.08)
    sig *= fade_in * fade_out
    stereo = np.stack([sig, sig * 0.99], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    return stereo / peak * 0.85


def make_ui_click() -> np.ndarray:
    """Crisp soft mechanical click when cards illuminate."""
    dur = 0.075
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    body = np.sin(2 * np.pi * 1450.0 * t * np.exp(-t * 22.0)) * np.exp(-t * 115.0)
    tick = np.sin(2 * np.pi * 3200.0 * t) * np.exp(-t * 240.0) * 0.45
    rng = np.random.default_rng(19)
    air = rng.standard_normal(n) * np.exp(-t * 320.0) * 0.18
    sig = (body * 0.72 + tick + air) * np.minimum(1.0, t / 0.0012)
    stereo = np.stack([sig * 0.96, sig], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    return stereo / peak * 0.55


def make_ding() -> np.ndarray:
    """Luxury golden chime harmonic bell for checkmarks."""
    dur = 0.72
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Warm major-9th bell shimmer (E6 + B6 + F#7 softly)
    partials = [
        (1046.50, 1.00, 6.2),   # C6
        (1567.98, 0.48, 8.0),   # G6
        (2093.00, 0.30, 10.5),  # C7
        (2637.02, 0.16, 13.0),  # E7
    ]
    sig_l = np.zeros(n)
    sig_r = np.zeros(n)
    for idx, (f, amp, decay) in enumerate(partials):
        detune = 1.0 + (idx % 2) * 0.0012
        sig_l += np.sin(2 * np.pi * f * t) * amp * np.exp(-t * decay)
        sig_r += np.sin(2 * np.pi * f * detune * t) * amp * np.exp(-t * decay)
    env = np.minimum(1.0, t / 0.004) * np.minimum(1.0, (dur - t) / 0.04)
    stereo = np.stack([sig_l * env, sig_r * env], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    return stereo / peak * 0.50


def make_ambient_bed() -> np.ndarray:
    """Ultra-clean subtle low-frequency tech ambient bed (16.0s seamless loop)."""
    dur = 16.0
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # Warm minor-add9 pad (C2, G2, D3, Eb3) with exact integer cycles over 16s for seamless loop
    freqs_l = [(64.0, 0.38), (96.0, 0.24), (144.0, 0.12), (192.0, 0.08)]
    freqs_r = [(64.0, 0.38), (96.125, 0.24), (144.125, 0.12), (191.875, 0.08)]

    l_ch = np.zeros(n)
    r_ch = np.zeros(n)
    # Slow breathing LFO (2 cycles per 16s)
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * (2.0 / dur) * t)
    for f, a in freqs_l:
        l_ch += np.sin(2 * np.pi * f * t) * a
    for f, a in freqs_r:
        r_ch += np.sin(2 * np.pi * f * t) * a

    # Gentle soft rhythmic sub-pulse at 90 BPM (24 beats in 16s)
    pulse_phase = (t * 1.5) % 1.0
    pulse = np.exp(-pulse_phase * 7.5) * np.sin(2 * np.pi * 64.0 * t) * 0.14

    l_ch = (l_ch * lfo + pulse)
    r_ch = (r_ch * (0.95 + 0.05 * np.cos(2 * np.pi * (1.0 / dur) * t)) + pulse)

    # Gentle low-pass smoothing
    stereo = np.stack([l_ch, r_ch], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    return stereo / peak * 0.42


def main() -> None:
    save_wav("whoosh.wav", make_whoosh())
    save_wav("sub_hit.wav", make_sub_hit())
    save_wav("ui_click.wav", make_ui_click())
    save_wav("ding.wav", make_ding())
    save_wav("ambient_bed.wav", make_ambient_bed())


if __name__ == "__main__":
    main()
