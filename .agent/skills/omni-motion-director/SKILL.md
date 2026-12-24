---
name: omni-motion-director
description: Ultimate 4-pillar hybrid motion graphics director combining (1) Remotion + Three.js 3D SaaS cinematography, (2) deterministic HTML5 Canvas spring physics & particle VFX, (3) Arabic/bilingual dark editorial typography & SVG choreography, and (4) Python Gemini TTS + procedural numpy SFX + FFmpeg -14 LUFS broadcast mastering. Built for crash-proof mobile-first cloud rendering and secret-safe GitHub delivery.
version: 1.0.0
---

# OMNI MOTION DIRECTOR — 4-Pillar Master Skill

Whenever the user requests a cinematic video, explainer, product promo, Reel, or TikTok, fuse all four pillars below into one unified, audio-first Remotion + Python pipeline.

## 0. Environment Pre-Flight Check
Silently verify before generating assets:
- Node.js, Remotion packages (`remotion`, `@remotion/three`, `three`, `@react-three/fiber`), and headless Chromium are ready.
- Python 3, `ffmpeg`, `ffprobe`, `numpy`, and `requests` are installed.
- Arabic fonts `Cairo` (500/700/900) and `IBM Plex Sans Arabic` are available locally or loaded deterministically via `@remotion/google-fonts` / `staticFile()` before frame 0.
- Ensure `.env` is listed in `.gitignore`.

## 1. Pillar 1 — Remotion & Three.js 3D Cinematography
- **Canvas & Aspect:** Default `1080x1920` (9:16), `30fps` (unless `16:9` or `60fps` is requested).
- **Deterministic Rendering Law:** NEVER use CSS `transition`, CSS `@keyframes`, `setTimeout`, or `requestAnimationFrame`. Drive EVERY transform, Three.js mesh, camera rig, and Canvas particle strictly from `useCurrentFrame()` and `useVideoConfig()` using `spring()` and `interpolate()` with seeded PRNG.
- **3D SaaS Hero Craft:** Use Three.js (`<ThreeCanvas>`) for hero devices (floating glass Android phone, 3D glowing cores, layered UI slabs) with studio rim lighting, subtle specular reflections, and smooth 3D camera push/pull/tilt choreography.
- **Cloud WebGL Safety:** Keep polygon counts lean and shader passes lightweight; render with headless-safe WebGL flags (`--gl=angle` or `--gl=swiftshader` fallback) so cloud workers without hardware GPUs never crash.

## 2. Pillar 2 — Deterministic HTML5 Canvas Physics & VFX Layer
- Embed a full-bleed `<canvas>` layer synchronized to `frame / fps` beneath/above UI cards for high-impact kinetic VFX:
  - Damped spring particle bursts on cuts and button clicks.
  - Flowing code waterfalls, glowing energy bridges between logos, laser QA scan beams, and live 3D-style audio waveform/spectrum bars.
  - Continuous micro-drift background dot-grid & radial ambient glows on EVERY frame (guarantees zero static frames on `freezedetect`).

## 3. Pillar 3 — Arabic Editorial Design, RTL & Visual Hierarchy
- **Multi-Act Color Evolution (videos >= 30s):** Shift accent palettes smoothly across story acts on deep obsidian (`#05070D`):
  - Act 1 (Hook/Disruption): Electric Cyan (`#00E5FF`) + Ice White.
  - Act 2 (Engine/Architecture): Royal Violet (`#8B5CF6`) + Emerald (`#10B981`).
  - Act 3 (Pipeline/Outro): Amber Gold (`#F59E0B`) + Iridescent Glass Sweep.
- **Strict RTL + Mandatory LTR Isolation:** Enforce `dir="rtl"` and `lang="ar"` globally with `Cairo` / `IBM Plex Sans Arabic`. Wrap ALL English names, domains (`khaled-tech.online`), repo slugs, percentages, and CLI commands inside explicit `<span dir="ltr" style={{unicodeBidi: 'isolate'}}>...</span>` so dots and slashes never flip.
- **High-Contrast & Zero-Overlap Laws:**
  - Any bright pill, badge, or CTA button (gold, yellow, cyan, emerald) MUST use dark text (`#080B12`).
  - Completely clear outgoing UI elements before mounting incoming overlays. Hold major payoff states (e.g., `100% ✓`) for `0.75s–0.9s`.
- **TikTok/Reels Safe Zones (1080x1920):** Keep all key text and UI inside `top >= 180px`, `bottom <= 1600px`, `left >= 70px`, `right <= 920px`.
- **Branding Watermark:** Place brand domain (`khaled-tech.online`, LTR) at 35% opacity in the upper safe zone during main scenes and fade it out cleanly before the outro card.

## 4. Pillar 4 — Audio-First Python Pipeline & -14 LUFS Mastering
Always build audio BEFORE final video rendering so scene timings lock tightly to actual speech length:
1. **API Key Hygiene:** Read `GEMINI_API_KEY` from the session environment ONLY. NEVER hardcode keys or write them to tracked files.
2. **Per-Scene Gemini TTS:** Generate `scene_XX_voice.wav` via `scripts/build_audio.py` using voice `Fenrir` (automatic fallback: `Charon` or `Orus`).
   - NEVER exceed `atempo=1.05` (no rushed speech). Leave `0.35s–0.45s` breathing room at scene transitions so SFX impacts land cleanly.
   - Output `src/audio_manifest.json` containing exact scene start/duration frames so Remotion compositions sync with 100% precision.
3. **Vocal Studio Chain (FFmpeg):**
   `highpass=f=85, equalizer=f=160:width_type=o:width=1.2:g=3.5, equalizer=f=3200:width_type=o:width=1.5:g=3.0, equalizer=f=7000:width_type=o:width=1.5:g=-2.0, acompressor=threshold=-18dB:ratio=3.5:attack=10:release=120:makeup=5`
4. **Procedural Tactile SFX (`numpy`):**
   - **BANNED:** Raw electronic sine-wave beeps for typing/UI pops.
   - **REQUIRED:** `15–25ms` high-passed filtered noise mechanical clicks, layered `whoosh + 55Hz sub-impact thump` on scene cuts, laser sweep for QA scenes, and an evolving low sub-bass ambient pad.
5. **Sidechain Ducking & Social Mastering:**
   - Mix SFX bed at `55%` using FFmpeg `sidechaincompress` keyed to the vocal track so SFX ducks cleanly under speech and punches through gaps.
   - Master final bus to TikTok/Reels loudness:
     `loudnorm=I=-14:TP=-1.0:LRA=6, alimiter=limit=0.95`
   - Audio-only tweaks MUST mux with `-c:v copy -c:a aac -b:a 192k`.

## 5. Crash-Proof Chunked Remotion Rendering
- For any video > 30 seconds (>900 frames), NEVER render the entire timeline in one Chromium process.
- Render scene-by-scene using `--frames=<start>-<end> --concurrency=2` into `out/chunks/scene_XX.mp4` (video-only or silent), concatenate via FFmpeg `concat`, then mux the mastered `out/master_audio.wav` into `exports/<name>.mp4`.

## 6. Mandatory Visual & Audio QA Gate
Before final full-length render:
1. Render 4–5 representative stills via `npx remotion still` across Acts 1–3 and inspect: Arabic letter connection, LTR domain isolation, bright-badge contrast, safe zones, 3D framing, and zero overlap. Fix any flaw first.
2. Verify final MP4 loudness is near `-14 LUFS` (zero clipping/NaN) and `freezedetect` reports zero static freezes.

## 7. Secret-Safe GitHub Delivery
1. Save final video to `exports/<descriptive_name>.mp4`.
2. Run `git status` and confirm zero API keys or `.env` files are staged or tracked.
3. Run `git add -f exports/<descriptive_name>.mp4`, commit, push to GitHub, and provide the exact download path.
