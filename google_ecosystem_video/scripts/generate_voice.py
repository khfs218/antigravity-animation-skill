#!/usr/bin/env python3
"""Generate Arabic narration via Gemini 3.8 Flash TTS (Developer API v1beta, NO vertexai=True),
trim silence, measure exact ms durations with ffprobe, build voice_full.wav,
timeline.json, captions.json, and voice_energy.json.
"""
from __future__ import annotations

import base64
import json
import math
import os
import re
import subprocess
import sys
import time
import wave
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

import numpy as np
from google import genai
from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = ROOT.parent
CACHE_DIR = ROOT / ".voice_cache"
PUBLIC_ASSETS = ROOT / "public" / "assets"
DATA_DIR = ROOT / "src" / "data"

FPS = 30
GAP_SENTENCE_MS = 140
GAP_CHAPTER_MS = 320
OUTRO_PAD_FRAMES = 45
TARGET_SR = 48000

PRIMARY_MODEL = "gemini-3.8-flash-tts"
FALLBACK_MODEL = "gemini-3.8-flash-lite-tts"
VOICE_NAME = "Charon"
STYLE_INSTRUCTION = (
    "أسلوب مذيع تقني محترف، صوت رجولي عميق وواضح وواثق، "
    "نطق عربي فصيح سليم تماماً، إيقاع حيوي وحماسي سريع بلا بطء أو وقفات طويلة."
)

CHAPTERS: list[dict[str, Any]] = [
    {
        "id": "CH.00",
        "hudLabel": "CH.00 الخطة",
        "title": "الصدمة والوعد",
        "sentences": [
            "الكل يحدثك عن صناعة المحتوى بالذكاء الاصطناعي، لكنهم يخفون عنك الحقيقة:",
            "الاشتراكات المدفوعة تبدأ من ستين دولاراً شهرياً وتحتاج حاسوباً قوياً!",
            "في دقيقتين فقط، سأكشف لك الطريقة الكاملة لصناعة هذا الفيديو بالذات.",
            "من هاتفك، بأدوات جوجل فقط، وبصفر دولار.",
        ],
    },
    {
        "id": "CH.01",
        "hudLabel": "CH.01 السكريبت",
        "title": "سر كتابة السكريبت في Gemini",
        "sentences": [
            "الخطوة الأولى هي الأساس: هندسة السكريبت القوي في Gemini.",
            "أكبر خطأ أن تكتب له «أعطني فكرة فيديو» وتنتظر معجزة!",
            "بدلاً من ذلك، أعطه المعادلة الثلاثية:",
            "أولاً، هوك صادم برقم أو حقيقة تخطف أول ثلاث ثوانٍ.",
            "ثانياً، خطوات عملية متسلسلة بلا أي حشو.",
            "ثالثاً، نهاية تدفع المشاهد للحفظ والمشاركة.",
            "والسر الأقوى: اطلب من Gemini تقسيم السكريبت إلى مشاهد بالثانية، مع وصف حركة كل بطاقة وزاوية الكاميرا.",
        ],
    },
    {
        "id": "CH.02",
        "hudLabel": "CH.02 الصوت",
        "title": "هندسة الصوت في Google AI Studio",
        "sentences": [
            "الخطوة الثانية: تحويل النص إلى صوت استوديو عبر Google AI Studio.",
            "خذ سكريبتك كما هو، اختر نبرة صوت عميقة وواثقة، واضبط الإيقاع ليكون سريعاً وحماسياً بلا وقفات مملة.",
            "بضغطة واحدة أو عبر الـ API تحصل على تعليق صوتي احترافي يتزامن بالملي ثانية… بدون مايكروفون وبدون أي اشتراك شهري.",
        ],
    },
    {
        "id": "CH.03",
        "hudLabel": "CH.03 المونتاج",
        "title": "الموشن والرندر السحابي في Google Antigravity",
        "sentences": [
            "الخطوة الثالثة والأقوى: بناء الموشن جرافيك والرندر السحابي عبر Google Antigravity.",
            "هنا يحدث السحر كله في السحابة بينما هاتفك بارد تماماً!",
            "أولاً: تسلّمه ملف هويتك مرة واحدة — ألوانك، خطك العربي، شعارك، ومفتاح الصوت — ليحفظ بصمتك دائماً.",
            "ثانياً: تلصق له البرومبت الهندسي من Gemini، فيكتب الكود بنفسه، يبني البطاقات بعمق ثلاثي الأبعاد، يركّب ترجمة الكاريوكي المتزامنة مع كل كلمة، ويدمج المؤثرات الصوتية ليخرج لك الفيديو جاهزاً بجودة كاملة.",
        ],
    },
    {
        "id": "CH.04",
        "hudLabel": "CH.04 المراجعة",
        "title": "فحص الجودة والتغليف بـ Gemini",
        "sentences": [
            "الخطوة الرابعة هي ما يفصل بين الهواة والمحترفين: المراجعة والتغليف مع Gemini.",
            "قبل أن تضغط نشر، اعرض عليه لقطات من الفيديو ليفحص اتصال الخط العربي، الهوامش الآمنة، وتباين الألوان.",
            "ثم اطلب منه فكرة غلاف تخطف العين، وعنواناً قوياً، ووصفاً متوافقاً مع الخوارزمية.",
        ],
    },
    {
        "id": "CH.05",
        "hudLabel": "SYSTEM ابدأ الآن",
        "title": "المنظومة الكاملة والذروة",
        "sentences": [
            "هذه هي المنظومة الذهبية الكاملة: Gemini للعقل والسكريبت والمراجعة، Google AI Studio للصوت، و Google Antigravity للموشن والرندر السحابي.",
            "من الفكرة إلى النشر، من هاتفك فقط، وبصفر دولار.",
            "احفظ الفيديو الآن لتعود إليه وقت التطبيق، وأرسله لصديقك الذي ما زال يؤجل البداية بحجة ضعف الإمكانيات.",
        ],
    },
]


def load_gemini_api_key() -> str:
    val = os.environ.get("GEMINI_API_KEY", "").strip()
    if val:
        return val
    for env_path in (ROOT / ".env", REPO_ROOT / ".env"):
        if env_path.is_file():
            for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if line.startswith("GEMINI_API_KEY="):
                    key = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if key:
                        return key
    raise RuntimeError("GEMINI_API_KEY not found in environment or .env")


def synthesize_sentence(api_key: str, sid: str, text: str, raw_wav: Path) -> str:
    """Synthesize a single sentence using Gemini Developer API v1beta (NO vertexai=True).
    Uses direct REST POST to avoid SDK sleeping for hours on daily 429 RetryInfo.
    Primary: gemini-3.8-flash-tts, fallback: gemini-3.8-flash-lite-tts.
    """
    import requests as req_lib

    if raw_wav.is_file() and raw_wav.stat().st_size > 2000:
        return "cached"

    models_order = (
        PRIMARY_MODEL,
        FALLBACK_MODEL,
        "gemini-3.1-flash-tts-preview",
        "gemini-2.5-flash-preview-tts",
    )
    last_err: Exception | None = None
    for model in models_order:
        try:
            t0 = time.time()
            # Use v1beta/interactions for Gemini 3.8 TTS models (supports speech_metadata style)
            if "3.8" in model:
                resp = req_lib.post(
                    "https://generativelanguage.googleapis.com/v1beta/interactions",
                    headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                    json={
                        "model": model,
                        "input": [
                            {
                                "type": "user_input",
                                "content": [
                                    {
                                        "type": "text",
                                        "text": text,
                                        "annotations": [
                                            {"type": "speech_metadata", "style": STYLE_INSTRUCTION}
                                        ],
                                    }
                                ],
                            }
                        ],
                        "response_format": {"type": "audio"},
                        "generation_config": {"speech_config": [{"voice": VOICE_NAME}]},
                    },
                    timeout=45,
                )
                if resp.status_code == 429:
                    print(f"    [429] {sid} ({model}) quota exceeded -> switching fallback", flush=True)
                    last_err = RuntimeError(f"429 {model}: {resp.text[:160]}")
                    continue
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:220]}")
                payload = resp.json()
                b64_data = None
                for step in payload.get("steps", []):
                    if step.get("type") == "model_output":
                        for item in step.get("content", []):
                            if item.get("type") == "audio" and item.get("data"):
                                b64_data = item["data"]
                if not b64_data:
                    raise RuntimeError("Empty audio in interactions response")
                audio_bytes = base64.b64decode(b64_data)
                raw_wav.write_bytes(audio_bytes)
                print(f"    [OK] {sid} ({model}) in {time.time()-t0:.1f}s ({len(audio_bytes)} bytes)", flush=True)
                return model
            else:
                # Classic generateContent fallback if 3.8 daily limits exhausted
                resp = req_lib.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                    headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                    json={
                        "contents": [{"parts": [{"text": f"{STYLE_INSTRUCTION}: {text}"}]}],
                        "generationConfig": {
                            "responseModalities": ["AUDIO"],
                            "speechConfig": {
                                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}}
                            },
                        },
                    },
                    timeout=45,
                )
                if resp.status_code == 429:
                    print(f"    [429] {sid} ({model}) quota exceeded -> switching fallback", flush=True)
                    last_err = RuntimeError(f"429 {model}: {resp.text[:160]}")
                    continue
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:220]}")
                payload = resp.json()
                inl = None
                for cand in payload.get("candidates", []):
                    for part in (cand.get("content") or {}).get("parts", []):
                        d = part.get("inlineData") or part.get("inline_data")
                        if d and d.get("data"):
                            inl = d
                            break
                if not inl:
                    raise RuntimeError("Empty inlineData audio")
                raw = base64.b64decode(inl["data"])
                mime = str(inl.get("mimeType") or inl.get("mime_type") or "").lower()
                if "l16" in mime or "pcm" in mime:
                    m = re.search(r"rate=(\d+)", mime)
                    sr = int(m.group(1)) if m else 24000
                    with wave.open(str(raw_wav), "wb") as wf:
                        wf.setnchannels(1)
                        wf.setsampwidth(2)
                        wf.setframerate(sr)
                        wf.writeframes(raw)
                else:
                    raw_wav.write_bytes(raw)
                print(f"    [OK] {sid} ({model}) in {time.time()-t0:.1f}s ({len(raw)} bytes)", flush=True)
                return model
        except Exception as e:
            last_err = e
            print(f"    [ERR] {sid} ({model}): {type(e).__name__}: {str(e)[:180]}", flush=True)
            time.sleep(1.5)
    raise RuntimeError(f"TTS failed for {sid} text={text!r}: {last_err}")


def trim_and_normalize_wav(src: Path, dst: Path) -> float:
    """Trim leading/trailing silence, resample to 48kHz stereo PCM16, and return exact duration in ms."""
    af_chain = (
        "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0.06:start_threshold=-42dB,"
        "areverse,"
        "highpass=f=70,"
        "apad=pad_dur=0.02"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(src),
            "-af", af_chain,
            "-ar", str(TARGET_SR),
            "-ac", "2",
            "-c:a", "pcm_s16le",
            str(dst),
        ],
        check=True,
    )
    return probe_duration_ms(dst)


def probe_duration_ms(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out) * 1000.0


def read_wav_stereo_i16(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        assert wf.getnchannels() == 2 and wf.getsampwidth() == 2 and wf.getframerate() == TARGET_SR
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).reshape(-1, 2)


def write_wav_stereo_i16(path: Path, data: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(TARGET_SR)
        wf.writeframes(data.astype(np.int16).tobytes())


def tokenize_display_words(text: str) -> list[str]:
    """Split sentence into clean caption tokens while preserving punctuation attached to words."""
    # Remove standalone em-dashes so captions stay crisp
    cleaned = text.replace("—", " ").replace("«", "").replace("»", "").replace('"', "")
    tokens = [t.strip() for t in re.split(r"\s+", cleaned) if t.strip()]
    # Join isolated Arabic conjunction 'و' if accidentally separated before English brand
    merged: list[str] = []
    for tok in tokens:
        if tok == "و" and merged:
            merged.append(tok)
        elif merged and merged[-1] == "و":
            merged[-1] = "و" + tok
        else:
            merged.append(tok)
    return merged


def word_weight(word: str) -> float:
    """Estimate relative spoken duration of a word in Arabic/English."""
    stripped = re.sub(r"[،؛:.!؟…]", "", word)
    # Count Arabic diacritics lightly
    diacritics = len(re.findall(r"[\u064B-\u065F\u0670]", stripped))
    base_len = max(1, len(stripped) - diacritics)
    # Latin words (e.g. Antigravity, Studio, API, Gemini) take slightly more time per char
    is_latin = bool(re.search(r"[A-Za-z]", stripped))
    w = base_len * (1.28 if is_latin else 1.0) + 1.4
    if word == "API":
        w = 6.2
    elif word.endswith(("،", ":")):
        w += 2.2
    elif word.endswith(("…", ".", "!", "؟")):
        w += 2.4
    return w


def build_word_timings(text: str, start_ms: float, end_ms: float) -> list[dict[str, Any]]:
    words = tokenize_display_words(text)
    if not words:
        return []
    weights = [word_weight(w) for w in words]
    total_w = sum(weights)
    dur = max(100.0, end_ms - start_ms)
    cursor = start_ms
    out: list[dict[str, Any]] = []
    for w, wt in zip(words, weights):
        w_dur = dur * (wt / total_w)
        out.append({
            "word": w,
            "startMs": round(cursor, 1),
            "endMs": round(cursor + w_dur, 1),
        })
        cursor += w_dur
    # Snap final endMs exactly
    out[-1]["endMs"] = round(end_ms, 1)
    return out


def chunk_words(words: list[dict[str, Any]], min_chunk: int = 3, max_chunk: int = 5) -> list[dict[str, Any]]:
    """Group a sentence's words into balanced chunks of 3 to 5 words."""
    chunks: list[dict[str, Any]] = []
    n = len(words)
    if n == 0:
        return chunks
    i = 0
    while i < n:
        rem = n - i
        if rem <= max_chunk:
            size = rem
        elif rem == 6:
            size = 3
        elif rem == 7:
            size = 4
        elif rem == 8:
            size = 4
        else:
            # Prefer breaking right after a comma/colon within 3..5 window
            size = 4
            for cand in (3, 4, 5):
                if words[i + cand - 1]["word"].endswith(("،", ":", "…")):
                    size = cand
                    break
        slice_w = words[i : i + size]
        chunks.append({
            "startMs": slice_w[0]["startMs"],
            "endMs": slice_w[-1]["endMs"],
            "startFrame": int(math.floor(slice_w[0]["startMs"] / 1000.0 * FPS)),
            "endFrame": int(math.ceil(slice_w[-1]["endMs"] / 1000.0 * FPS)),
            "words": slice_w,
        })
        i += size
    return chunks


def main() -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_ASSETS.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    api_key = load_gemini_api_key()

    # Phase 1: Synthesize all missing clips concurrently (max_workers=3)
    jobs: list[tuple[str, str, Path]] = []
    for ch in CHAPTERS:
        for si, text in enumerate(ch["sentences"]):
            sid = f"{ch['id'].lower().replace('.', '')}_s{si+1:02d}"
            raw_wav = CACHE_DIR / f"{sid}_raw.wav"
            if not (raw_wav.is_file() and raw_wav.stat().st_size > 2000):
                jobs.append((sid, text, raw_wav))

    used_models: dict[str, str] = {}
    if jobs:
        print(f"Synthesizing {len(jobs)} remaining sentences (max_workers=3)...", flush=True)
        with ThreadPoolExecutor(max_workers=3) as ex:
            futs = {ex.submit(synthesize_sentence, api_key, sid, text, raw_wav): sid for sid, text, raw_wav in jobs}
            for fut in as_completed(futs):
                sid = futs[fut]
                used_models[sid] = fut.result()
    else:
        print("All sentences already cached!", flush=True)

    segments: list[np.ndarray] = []
    timeline_chapters: list[dict[str, Any]] = []
    all_chunks: list[dict[str, Any]] = []
    cursor_ms = 0.0
    total_sentences = sum(len(ch["sentences"]) for ch in CHAPTERS)
    sent_counter = 0

    for ci, ch in enumerate(CHAPTERS):
        ch_start_ms = cursor_ms
        ch_sentences: list[dict[str, Any]] = []
        print(f"\n[{ch['id']}] {ch['title']}", flush=True)

        for si, text in enumerate(ch["sentences"]):
            sent_counter += 1
            sid = f"{ch['id'].lower().replace('.', '')}_s{si+1:02d}"
            raw_wav = CACHE_DIR / f"{sid}_raw.wav"
            clean_wav = CACHE_DIR / f"{sid}_clean.wav"

            used = used_models.get(sid, "cached")
            dur_ms = trim_and_normalize_wav(raw_wav, clean_wav)
            pcm = read_wav_stereo_i16(clean_wav)

            s_start_ms = cursor_ms
            s_end_ms = s_start_ms + dur_ms
            segments.append(pcm)
            cursor_ms = s_end_ms

            words = build_word_timings(text, s_start_ms, s_end_ms)
            ch_chunks = chunk_words(words)
            for c_item in ch_chunks:
                c_item["chapterId"] = ch["id"]
                c_item["sentenceId"] = sid
                all_chunks.append(c_item)

            ch_sentences.append({
                "id": sid,
                "text": text,
                "startMs": round(s_start_ms, 1),
                "endMs": round(s_end_ms, 1),
                "durationMs": round(dur_ms, 1),
                "startFrame": int(round(s_start_ms / 1000.0 * FPS)),
                "endFrame": int(round(s_end_ms / 1000.0 * FPS)),
                "wordCount": len(words),
            })
            print(f"  ({sent_counter}/{total_sentences}) {sid}: {dur_ms:.0f}ms [{used}]", flush=True)

            # Add breathing gap after sentence (except after the very last sentence of the whole video)
            is_last_in_ch = si == len(ch["sentences"]) - 1
            is_last_overall = ci == len(CHAPTERS) - 1 and is_last_in_ch
            if not is_last_overall:
                gap_ms = GAP_CHAPTER_MS if is_last_in_ch else GAP_SENTENCE_MS
                gap_samples = int(round(TARGET_SR * gap_ms / 1000.0))
                segments.append(np.zeros((gap_samples, 2), dtype=np.int16))
                cursor_ms += gap_ms

        ch_end_ms = ch_sentences[-1]["endMs"]
        # Extend visual chapter to include the inter-chapter pause (so transitions are seamless)
        ch_visual_end_ms = cursor_ms if ci < len(CHAPTERS) - 1 else ch_end_ms
        timeline_chapters.append({
            "id": ch["id"],
            "hudLabel": ch["hudLabel"],
            "title": ch["title"],
            "startMs": round(ch_start_ms, 1),
            "endMs": round(ch_end_ms, 1),
            "visualEndMs": round(ch_visual_end_ms, 1),
            "startFrame": int(round(ch_start_ms / 1000.0 * FPS)),
            "endFrame": int(round(ch_end_ms / 1000.0 * FPS)),
            "visualEndFrame": int(round(ch_visual_end_ms / 1000.0 * FPS)),
            "sentences": ch_sentences,
        })

    # Concatenate full voice track + outro silence tail matching OUTRO_PAD_FRAMES
    voice_pcm = np.concatenate(segments, axis=0)
    voice_dur_ms = len(voice_pcm) / TARGET_SR * 1000.0
    voice_frames = int(math.ceil(voice_dur_ms / 1000.0 * FPS))
    total_frames = voice_frames + OUTRO_PAD_FRAMES
    total_samples = int(round(total_frames / FPS * TARGET_SR))
    if len(voice_pcm) < total_samples:
        pad = np.zeros((total_samples - len(voice_pcm), 2), dtype=np.int16)
        voice_pcm_padded = np.concatenate([voice_pcm, pad], axis=0)
    else:
        voice_pcm_padded = voice_pcm[:total_samples]

    out_voice = PUBLIC_ASSETS / "voice_full.wav"
    write_wav_stereo_i16(out_voice, voice_pcm_padded)

    # Ensure final chapter visualEndFrame fills to total_frames
    timeline_chapters[-1]["visualEndFrame"] = total_frames
    timeline_chapters[-1]["visualEndMs"] = round(total_frames / FPS * 1000.0, 1)

    # Ensure zero frame gaps/overlaps between sequential chapters
    for idx in range(len(timeline_chapters) - 1):
        timeline_chapters[idx]["visualEndFrame"] = timeline_chapters[idx + 1]["startFrame"]

    # Compute per-frame normalized RMS energy envelope for CH.02 reactive waveform
    mono = voice_pcm_padded.mean(axis=1).astype(np.float32) / 32768.0
    samples_per_frame = TARGET_SR / FPS
    energy: list[float] = []
    for f in range(total_frames):
        s0 = int(f * samples_per_frame)
        s1 = min(len(mono), int((f + 1) * samples_per_frame))
        if s1 > s0:
            rms = float(np.sqrt(np.mean(mono[s0:s1] ** 2)))
        else:
            rms = 0.0
        energy.append(rms)
    peak = max(energy) if energy else 1.0
    norm_energy = [round(min(1.0, (e / (peak * 0.72)) ** 0.75), 4) for e in energy]

    timeline_obj = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "voiceDurationMs": round(voice_dur_ms, 1),
        "voiceFrames": voice_frames,
        "outroPadFrames": OUTRO_PAD_FRAMES,
        "durationInFrames": total_frames,
        "durationSec": round(total_frames / FPS, 2),
        "voiceModel": PRIMARY_MODEL,
        "voiceName": VOICE_NAME,
        "chapters": timeline_chapters,
    }
    captions_obj = {
        "fps": FPS,
        "chunkCount": len(all_chunks),
        "chunks": all_chunks,
    }

    (DATA_DIR / "timeline.json").write_text(json.dumps(timeline_obj, ensure_ascii=False, indent=2), encoding="utf-8")
    (DATA_DIR / "captions.json").write_text(json.dumps(captions_obj, ensure_ascii=False, indent=2), encoding="utf-8")
    (DATA_DIR / "voice_energy.json").write_text(json.dumps(norm_energy), encoding="utf-8")

    print("\n=== VOICE GENERATION COMPLETE ===", flush=True)
    print(f"Total voice: {voice_dur_ms/1000:.2f}s ({voice_frames} frames)")
    print(f"Total video: {total_frames/FPS:.2f}s ({total_frames} frames, +{OUTRO_PAD_FRAMES} outro frames)")
    print(f"Chunks: {len(all_chunks)}")
    for ch in timeline_chapters:
        print(f"  {ch['id']}: frames {ch['startFrame']}..{ch['visualEndFrame']} ({(ch['visualEndFrame']-ch['startFrame'])/FPS:.2f}s)")


if __name__ == "__main__":
    main()
