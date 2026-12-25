#!/usr/bin/env python3
"""Mix voice_full.wav + ducked ambient_bed.wav (-22dB under speech) + frame-exact SFX,
then apply two-pass EBU R128 loudness mastering (-14 LUFS, True Peak <= -1.5 dBFS).
"""
from __future__ import annotations

import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "src" / "data"
PUBLIC_ASSETS = ROOT / "public" / "assets"
SFX_DIR = ROOT / "public" / "sfx"
SR = 48000


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        sr = wf.getframerate()
        assert sr == SR, f"Expected {SR}Hz, got {sr}Hz in {path}"
        raw = wf.readframes(wf.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch == 1:
        arr = np.stack([arr, arr], axis=1)
    else:
        arr = arr.reshape(-1, ch)[:, :2]
    return arr


def write_wav(path: Path, data: np.ndarray) -> None:
    clipped = np.clip(data, -0.999, 0.999)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def place_sfx(mix: np.ndarray, sfx: np.ndarray, frame: int, fps: int, gain: float) -> None:
    idx = max(0, int(round(frame / fps * SR)))
    if idx >= len(mix):
        return
    end = min(len(mix), idx + len(sfx))
    mix[idx:end] += sfx[: end - idx] * gain


def main() -> None:
    timeline = json.loads((DATA_DIR / "timeline.json").read_text(encoding="utf-8"))
    fps = timeline["fps"]
    chapters = timeline["chapters"]

    voice = read_wav(PUBLIC_ASSETS / "voice_full.wav")
    total_len = len(voice)

    whoosh = read_wav(SFX_DIR / "whoosh.wav")
    sub_hit = read_wav(SFX_DIR / "sub_hit.wav")
    ui_click = read_wav(SFX_DIR / "ui_click.wav")
    ding = read_wav(SFX_DIR / "ding.wav")
    ambient = read_wav(SFX_DIR / "ambient_bed.wav")

    # Loop ambient bed cleanly to total_len with smooth fade in/out
    reps = int(np.ceil(total_len / len(ambient)))
    bed = np.tile(ambient, (reps, 1))[:total_len].copy()

    # Compute smooth voice activity envelope for automatic -22dB ducking under speech
    mono_abs = np.abs(voice).mean(axis=1)
    # RMS in 50ms windows
    win = int(SR * 0.05)
    kernel = np.ones(win) / win
    env = np.sqrt(np.convolve(mono_abs ** 2, kernel, mode="same"))
    # Threshold speech active
    active = np.clip((env - 0.012) / 0.04, 0.0, 1.0)
    # Smooth release/attack (~220ms)
    sm_win = int(SR * 0.22)
    sm_active = np.convolve(active, np.ones(sm_win) / sm_win, mode="same")
    # During silence: bed gain -13dB (~0.22); during speech: -22dB below voice RMS (~0.065)
    # Also calibrate relative to voice RMS
    voice_rms = float(np.sqrt(np.mean(voice[env > 0.02] ** 2))) if np.any(env > 0.02) else 0.14
    bed_rms = float(np.sqrt(np.mean(bed ** 2))) or 0.1
    target_duck_rms = voice_rms * (10 ** (-22.0 / 20.0))
    target_open_rms = voice_rms * (10 ** (-14.5 / 20.0))
    duck_scale = target_duck_rms / bed_rms
    open_scale = target_open_rms / bed_rms
    bed_gain = open_scale + (duck_scale - open_scale) * sm_active
    bed *= bed_gain[:, None]

    # Fade bed gently at start and tail
    fi = min(total_len, int(SR * 0.8))
    fo = min(total_len, int(SR * 1.4))
    bed[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    bed[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    mix = voice + bed

    # Place chapter transition whooshes and exact beat-synced SFX
    ch_map = {c["id"]: c for c in chapters}

    for ch in chapters[1:]:
        place_sfx(mix, whoosh, ch["startFrame"] - 6, fps, 0.34)

    # CH.00: shock $60 hit + golden flip whoosh + 4 roadmap clicks
    c0 = ch_map["CH.00"]
    c0_s2 = c0["sentences"][1]["startFrame"]
    c0_s3 = c0["sentences"][2]["startFrame"]
    c0_s4 = c0["sentences"][3]["startFrame"]
    place_sfx(mix, sub_hit, c0_s2 + 32, fps, 0.46)
    place_sfx(mix, whoosh, c0_s3 - 6, fps, 0.30)
    for off in (12, 28, 44):
        place_sfx(mix, ui_click, c0_s3 + off, fps, 0.28)
    place_sfx(mix, ui_click, c0_s4 + 4, fps, 0.28)

    # CH.01: bad prompt click + 3 formula lights (01 HOOK, 02 VALUE, 03 CTA) + storyboard
    c1 = ch_map["CH.01"]
    place_sfx(mix, ui_click, c1["sentences"][1]["startFrame"] + 18, fps, 0.26)
    for idx in (3, 4, 5):
        if idx < len(c1["sentences"]):
            place_sfx(mix, ui_click, c1["sentences"][idx]["startFrame"], fps, 0.32)
            place_sfx(mix, ding, c1["sentences"][idx]["startFrame"] + 4, fps, 0.14)
    if len(c1["sentences"]) > 6:
        place_sfx(mix, whoosh, c1["sentences"][6]["startFrame"] - 4, fps, 0.24)

    # CH.02: 3 slider clicks
    c2 = ch_map["CH.02"]
    c2_s2 = c2["sentences"][1]["startFrame"]
    c2_s3 = c2["sentences"][2]["startFrame"]
    place_sfx(mix, ui_click, c2_s2, fps, 0.26)
    place_sfx(mix, ui_click, c2_s2 + 14, fps, 0.26)
    place_sfx(mix, ui_click, c2_s3 + 4, fps, 0.28)

    # CH.03: 4 identity dings + dual panel whoosh
    c3 = ch_map["CH.03"]
    c3_s3 = c3["sentences"][2]["startFrame"]
    c3_s4 = c3["sentences"][3]["startFrame"]
    for i in range(4):
        place_sfx(mix, ding, c3_s3 + 22 + i * 18, fps, 0.22)
    place_sfx(mix, whoosh, c3_s4 - 4, fps, 0.28)

    # CH.04: 3 visual QA dings + 3 packaging clicks
    c4 = ch_map["CH.04"]
    c4_s2 = c4["sentences"][1]["startFrame"]
    c4_s3 = c4["sentences"][2]["startFrame"]
    for off in (22, 52, 82):
        place_sfx(mix, ding, c4_s2 + off, fps, 0.24)
    for i in range(3):
        place_sfx(mix, ui_click, c4_s3 + 8 + i * 10, fps, 0.26)

    # CH.05: $0 climax sub_hit + golden ding + outro 3 CTA clicks
    c5 = ch_map["CH.05"]
    c5_s2 = c5["sentences"][1]["startFrame"]
    c5_s3 = c5["sentences"][2]["startFrame"]
    total_frames = timeline["durationInFrames"]
    outro_start = max(c5_s3 - 6, total_frames - 210)
    place_sfx(mix, sub_hit, c5_s2 + 2, fps, 0.56)
    place_sfx(mix, ding, c5_s2 + 6, fps, 0.24)
    for i in range(3):
        place_sfx(mix, ui_click, outro_start + 12 + i * 14, fps, 0.26)

    # Soft safety limiter before loudnorm
    raw_mix = ROOT / ".voice_cache" / "premaster_mix.wav"
    raw_mix.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(mix))) or 1.0
    if peak > 0.96:
        mix = mix / peak * 0.96
    write_wav(raw_mix, mix)

    # Pass 1: measure EBU R128 loudness
    print("Running EBU R128 Pass 1 analysis...", flush=True)
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_mix),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.DOTALL)
    if not m:
        raise RuntimeError(f"Failed to parse loudnorm JSON:\n{p1.stderr[-600:]}")
    stats = json.loads(m.group(0))
    print(f"  Pass 1: input_i={stats['input_i']} LUFS, input_tp={stats['input_tp']} dBTP", flush=True)

    # Pass 2: exact linear loudness normalization to -14 LUFS, True Peak <= -1.5 dBFS
    out_master = PUBLIC_ASSETS / "master_audio.wav"
    ln_filter = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:"
        f"measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:"
        f"measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=json"
    )
    p2 = subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_mix),
            "-af", ln_filter,
            "-ar", str(SR),
            "-ac", "2",
            "-c:a", "pcm_s16le",
            str(out_master),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m2 = re.search(r"\{[^{}]*\"output_i\"[^{}]*\}", p2.stderr, re.DOTALL)
    if m2:
        st2 = json.loads(m2.group(0))
        print(f"  Pass 2 mastered: output_i={st2['output_i']} LUFS, output_tp={st2['output_tp']} dBTP", flush=True)
    print(f"Wrote {out_master} ({out_master.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
