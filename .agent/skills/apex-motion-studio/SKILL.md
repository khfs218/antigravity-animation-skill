---
name: apex-motion-studio
description: Studio-grade Arabic & bilingual Dark Glassmorphism + 3D SaaS motion graphics engine for mobile-first cloud rendering (9:16 & 16:9). Enforces dynamic 3D camera choreography, Cairo RTL + LTR isolation, TikTok/Reels safe zones, -14 LUFS broadcast vocal mastering with sidechain ducking, tactile mechanical SFX (zero sine beeps), chunked rendering for long videos, mandatory Visual/Audio QA, and secret-safe GitHub export.
version: 2.0.0
---

# APEX MOTION STUDIO — Master Production Skill

Whenever the user requests a motion graphics video, explainer, promo, Reel, TikTok, or visual edit, follow these non-negotiable engineering standards automatically.

## 1. Environment Pre-Flight Check
Before generating assets, silently verify:
- `ffmpeg`, `ffprobe`, `numpy`, `requests` are installed.
- Arabic font `Cairo` (weights 500, 700, 900) and fallback `IBM Plex Sans Arabic` are installed and loaded.
- If missing, install them automatically before rendering.

## 2. Visual Direction & 3D Camera Craft (Anti-Generic Rules)
- **Canvas & Palette:** Deep cinematic obsidian background (`#05070D`) with subtle 3D dot-grid and breathing ambient radial glows.
- **Multi-Act Color Evolution (for videos >= 30s):** Shift accent palettes smoothly across story acts to maximize viewer retention:
  - Act 1 (Hook/Problem): Electric Cyan (`#00E5FF`) + Ice White.
  - Act 2 (Solution/Engine): Royal Violet (`#8B5CF6`) + Emerald (`#10B981`).
  - Act 3 (Pipeline/Outro): Amber Gold (`#F59E0B`) + Iridescent Glass.
- **Dynamic Camera Choreography:** Never leave a scene static. Combine continuous micro-drift, `Dynamic Zoom (1.0 -> 1.35x)` tracking active typing/UI focus, `snap zoom-out` on action clicks, `3D perspective tilt`, and multi-layer `parallax`.
- **Snappy Motion Physics:** Strictly forbid linear easing. Use aggressive `expo ease-out` for entrances/transitions and damped `spring` overshoot for pop-in cards/badges. Add subtle motion trail/blur on rapid cuts.
- **Specular Glass Polish:** Every glass card must have subtle frosted translucency, `1px` gradient rim light, and diagonal `light sweep` across hero/outro cards.
- **Zero-Freeze Guarantee:** Keep continuous background particle/glow drift on EVERY frame so `ffmpeg freezedetect` reports zero static freezes.

## 3. Strict Typography, RTL & Layout Safety
- **Arabic RTL Core:** Always apply `dir="rtl"`, `lang="ar"`, and `Cairo` font with full ligature shaping.
- **Mandatory LTR Isolation:** Wrap all English terms, URLs (`khaled-tech.online`), repository names, CLI commands, and percentages in explicit LTR isolation (`dir="ltr"` / Unicode isolate) so punctuation and slashes never flip.
- **High-Contrast Law:** Any bright badge, pill, or CTA button (yellow, gold, cyan, bright green) MUST use dark text (`#080B12`). Never put white text on yellow/light backgrounds.
- **Zero-Overlap Transition Law:** Completely clear/fade outgoing UI elements (e.g., search input box) BEFORE spawning incoming overlays (e.g., progress bar). Hold key completion states (e.g., `100% ✓`) clearly for `0.75s–0.9s`.
- **TikTok/Reels Safe Zones (1080x1920):** Keep all vital text and UI strictly inside `top >= 180px`, `bottom <= 1600px`, `left >= 70px`, `right <= 920px`.
- **Branding Watermark (when requested):** Display brand domain in LTR at 35% opacity in the upper safe zone during main scenes, and fade it out cleanly before the outro card.

## 4. Studio Audio Engineering & -14 LUFS Mastering
- **API Key Hygiene:** Read `GEMINI_API_KEY` from session environment only. NEVER write keys to tracked files or logs; ensure `.env` is in `.gitignore`.
- **Voiceover (Gemini TTS):**
  - Default Voice: `Fenrir` (deep, authoritative tech narrator). Automatic fallback: `Charon` or `Orus` if unavailable.
  - Natural Pacing Rule: Generate voice per scene. NEVER exceed `atempo=1.05` (no sped-up/rushed speech). Leave `0.30s–0.45s` breathing room at scene transitions so SFX impacts punch cleanly.
- **Vocal Studio Chain (FFmpeg):**
  `highpass=f=85, equalizer=f=160:width_type=o:width=1.2:g=3.5, equalizer=f=3200:width_type=o:width=1.5:g=3.0, equalizer=f=7000:width_type=o:width=1.5:g=-2.0, acompressor=threshold=-18dB:ratio=3.5:attack=10:release=120:makeup=5`
- **Procedural Tactile SFX (`numpy`):**
  - **BANNED:** Raw electronic sine-wave beeps for typing or UI pops.
  - **REQUIRED:** Crisp `15–25ms` high-passed filtered noise clicks for typing/taps; layered cinematic `whoosh + 55Hz sub-impact thump` on scene cuts; continuous subtle low sub-bass ambient pad to eliminate dead silence.
- **Sidechain Ducking & Social Media Mastering:**
  - Mix SFX bed at `55%` relative volume using FFmpeg `sidechaincompress` keyed to `voice.wav` so SFX ducks smoothly during speech and rises powerfully in gaps.
  - Final master bus MUST target TikTok/Reels loudness (never quiet `-24 LUFS` defaults):
    `loudnorm=I=-14:TP=-1.0:LRA=6, alimiter=limit=0.95`
  - Audio-only revisions MUST use `-c:v copy -c:a aac -b:a 192k` without re-rendering video frames.

## 5. Crash-Proof Chunked Rendering Pipeline
- Default spec: `1080x1920`, `30fps` (unless user explicitly requests `60fps` or `16:9`).
- **Chunking Rule:** For any video longer than `30 seconds` (>900 frames), ALWAYS render scene-by-scene (`scene_01.mp4` ... `scene_N.mp4`), concatenate via FFmpeg `concat`, then mux mastered audio. This prevents cloud OOM crashes and enables fast single-scene edits.

## 6. Mandatory Visual & Audio QA Gate
Before delivering any final MP4:
1. Extract 3–5 representative still frames across scenes and visually inspect: Arabic letter connection, LTR URLs, contrast on bright badges, safe-zone padding, and zero overlap. Fix defects before full render.
2. Run `freezedetect` and audio loudness verification (confirm integrated loudness near `-14 LUFS`, zero NaN/clipping).

## 7. Secret-Safe GitHub Delivery
1. Save final deliverable to `exports/<descriptive_name>.mp4`.
2. Run `git status` and verify zero API keys or `.env` files are tracked or staged.
3. Force-add only the deliverable (`git add -f exports/<name>.mp4`), commit, push, and return the exact GitHub file path for mobile download.
