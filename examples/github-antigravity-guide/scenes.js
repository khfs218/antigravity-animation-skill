/**
 * GitHub + Antigravity Mobile Motion Graphics Guide (24s, 30fps, 1080x1920, Arabic RTL, Cairo).
 * Dark Glassmorphism UI — 6 continuous scenes:
 *  - B1 (0.0 - 3.5s):  Hook headline + 2 bouncy red-X badges
 *  - B2 (3.5 - 7.5s):  Step 1 — GitHub repo card, cursor clicks Fork -> green pulse
 *  - B3 (7.5 - 11.5s): Step 2 — GitHub <-> Antigravity link + Continue in Remote
 *  - B4 (11.5 - 15.5s): Step 3 — 3D tilted Glass Terminal with 3 green check lines
 *  - B5 (15.5 - 19.5s): Step 4 — Prompt typing -> press -> 0%-100% cloud MP4 progress
 *  - B6 (19.5 - 24.0s): Step 5 — exports/video.mp4 -> Download Raw -> phone checkmark -> outro sweep
 */

import { clamp, cubicBezier, lerp, seededRnd, spring, SPRING_PRESETS, stagger } from '/engine/core/math.js';
import { colorWithAlpha, drawVignette } from '/engine/core/lighting.js';

const FONT_AR = '"Cairo", Inter, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const EASE_EXPO_OUT = cubicBezier(0.16, 1.0, 0.30, 1.0);
const EASE_SMOOTH = cubicBezier(0.42, 0.0, 0.22, 1.0);

const PROMPT_TEXT = 'اصنع فيديو موشن جرافيك 9:16...';
const PROMPT_GRAPHEMES = splitArabicGraphemes(PROMPT_TEXT);

function splitArabicGraphemes(str) {
  const out = [];
  for (const ch of str) {
    const code = ch.codePointAt(0);
    const isMark = (code >= 0x064b && code <= 0x065f) || code === 0x0670 || code === 0x0640;
    if (isMark && out.length > 0) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

function parseHex(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function lerpHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ca = parseHex(a);
  const cb = parseHex(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], k))},${Math.round(lerp(ca[1], cb[1], k))},${Math.round(lerp(ca[2], cb[2], k))})`;
}

function rgbaRgb(rgbStr, alpha) {
  return rgbStr.replace('rgb(', 'rgba(').replace(')', `,${clamp(alpha, 0, 1).toFixed(3)})`);
}

function pickPalette(globalT) {
  // Smooth continuous cyan / violet / emerald drift across all 24s
  const phase = (globalT * 0.22) % 3;
  if (phase < 1) {
    return {
      c1: lerpHex('#22d3ee', '#8b5cf6', phase),
      c2: lerpHex('#8b5cf6', '#10b981', phase),
      c3: lerpHex('#10b981', '#22d3ee', phase),
    };
  }
  if (phase < 2) {
    const k = phase - 1;
    return {
      c1: lerpHex('#8b5cf6', '#10b981', k),
      c2: lerpHex('#10b981', '#22d3ee', k),
      c3: lerpHex('#22d3ee', '#8b5cf6', k),
    };
  }
  const k = phase - 2;
  return {
    c1: lerpHex('#10b981', '#22d3ee', k),
    c2: lerpHex('#22d3ee', '#8b5cf6', k),
    c3: lerpHex('#8b5cf6', '#10b981', k),
  };
}

/** Continuous deep obsidian backdrop with breathing cyan/violet/emerald orbs, dot-grid & particles. */
function drawBackdrop(ctx, w, h, globalT, focusX = w * 0.5, focusY = h * 0.5, boost = 1.0) {
  const cols = pickPalette(globalT);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#02040a');
  bg.addColorStop(0.5, '#050914');
  bg.addColorStop(1, '#020309');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const breath = 1 + Math.sin(globalT * 1.9) * 0.14;
  const o1x = focusX + Math.cos(globalT * 0.62) * 210 - 90;
  const o1y = focusY + Math.sin(globalT * 0.55) * 180 - 190;
  const o2x = w - focusX + Math.sin(globalT * 0.71) * 220 + 80;
  const o2y = h * 0.56 + Math.cos(globalT * 0.64) * 170;
  const o3x = w * 0.5 + Math.sin(globalT * 0.85 + 1.6) * 260;
  const o3y = h * 0.27 + Math.cos(globalT * 0.78) * 120;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [ox, oy, r, col, a] of [
    [o1x, o1y, 580 * breath, cols.c1, 0.30 * boost],
    [o2x, o2y, 620 * (2 - breath * 0.86), cols.c2, 0.27 * boost],
    [o3x, o3y, 460 * (0.94 + 0.09 * Math.sin(globalT * 2.5)), cols.c3, 0.20 * boost],
  ]) {
    const g = ctx.createRadialGradient(ox, oy, 16, ox, oy, r);
    g.addColorStop(0, rgbaRgb(col, a));
    g.addColorStop(0.45, rgbaRgb(col, a * 0.34));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // Drifting subtle dot-grid illuminated around focus point
  const spacing = 56;
  const sx = (globalT * 10) % spacing;
  const sy = (globalT * 16) % spacing;
  ctx.save();
  for (let gx = -spacing; gx < w + spacing; gx += spacing) {
    for (let gy = -spacing; gy < h + spacing; gy += spacing) {
      const px = gx + sx;
      const py = gy + sy;
      const prox = clamp(1 - Math.hypot(px - focusX, py - focusY) / 860);
      const tw = 0.74 + 0.26 * Math.sin(globalT * 2.0 + gx * 0.02 + gy * 0.014);
      const a = (0.04 + prox * 0.14) * tw;
      ctx.fillStyle = `rgba(186, 214, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.2 + prox * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Rising ambient luminous dust motes
  ctx.save();
  for (let i = 0; i < 32; i++) {
    const bx = seededRnd(83, i * 3) * w;
    const by = seededRnd(83, i * 3 + 1) * h;
    const spd = 20 + seededRnd(83, i * 3 + 2) * 38;
    const px = (bx + Math.sin(globalT * 1.05 + i * 1.4) * 32 + w) % w;
    const py = (by - globalT * spd + h * 15) % h;
    const r = 1.1 + seededRnd(97, i) * 2.2;
    const pulse = 0.35 + 0.65 * Math.sin(globalT * 2.6 + i * 2.1);
    const col = i % 3 === 0 ? cols.c1 : i % 3 === 1 ? cols.c2 : cols.c3;
    ctx.fillStyle = rgbaRgb(col, 0.38 * pulse);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return cols;
}

/** Subtle transition motion-blur streak & soft radial bloom at beat openings. */
function drawTransitionSweep(ctx, w, h, localT, accent = '#22d3ee') {
  if (localT >= 0.44) return;
  const k = clamp(localT / 0.44);
  const strength = Math.sin(k * Math.PI);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 12; i++) {
    const y = seededRnd(311, i) * h;
    const len = 240 + seededRnd(312, i) * 460;
    const x = lerp(-len, w + 80, EASE_EXPO_OUT(clamp(k + seededRnd(313, i) * 0.2)));
    ctx.globalAlpha = strength * (0.10 + seededRnd(314, i) * 0.16);
    ctx.fillStyle = i % 2 === 0 ? accent : '#a78bfa';
    ctx.beginPath();
    ctx.roundRect(x, y, len, 3 + seededRnd(315, i) * 4, 3);
    ctx.fill();
  }
  const flash = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.72);
  flash.addColorStop(0, colorWithAlpha(accent, strength * 0.20));
  flash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = flash;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Frosted dark glass panel with optional 3D extrusion bevel & diagonal sheen sweep. */
function drawGlassCard(ctx, x, y, w, h, r, opts = {}) {
  const {
    accent = '#22d3ee',
    accent2 = '#8b5cf6',
    fillAlpha = 0.11,
    borderAlpha = 0.46,
    glowStrength = 0.30,
    sheen = null,
    extrudeX = 0,
    extrudeY = 0,
  } = opts;

  ctx.save();
  // Soft layered drop shadow (fast, no heavy software Gaussian blur)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.roundRect(x + extrudeX * 0.5 - 4, y + 18 + Math.abs(extrudeY), w + 8, h + 10, r + 4);
  ctx.fill();

  if (Math.abs(extrudeX) > 0.5 || Math.abs(extrudeY) > 0.5) {
    ctx.fillStyle = colorWithAlpha(accent, 0.12);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x + extrudeX, y + extrudeY, w, h, r);
    ctx.fill();
    ctx.stroke();
  }

  if (glowStrength > 0.01) {
    const outer = ctx.createRadialGradient(
      x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.16,
      x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.72
    );
    outer.addColorStop(0, colorWithAlpha(accent, glowStrength * 0.30));
    outer.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = outer;
    ctx.fillRect(x - 140, y - 140, w + 280, h + 280);
  }

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();

  const fill = ctx.createLinearGradient(x, y, x + w, y + h);
  fill.addColorStop(0, `rgba(255,255,255,${(fillAlpha + 0.045).toFixed(3)})`);
  fill.addColorStop(0.42, 'rgba(14, 21, 38, 0.68)');
  fill.addColorStop(1, 'rgba(8, 12, 24, 0.80)');
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  const b1 = ctx.createRadialGradient(x + w * 0.84, y + h * 0.12, 8, x + w * 0.84, y + h * 0.12, Math.max(w, h) * 0.72);
  b1.addColorStop(0, colorWithAlpha(accent, 0.24));
  b1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = b1;
  ctx.fillRect(x, y, w, h);

  const b2 = ctx.createRadialGradient(x + w * 0.16, y + h * 0.88, 8, x + w * 0.16, y + h * 0.88, Math.max(w, h) * 0.65);
  b2.addColorStop(0, colorWithAlpha(accent2, 0.18));
  b2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = b2;
  ctx.fillRect(x, y, w, h);

  const topStrip = ctx.createLinearGradient(0, y, 0, y + h * 0.28);
  topStrip.addColorStop(0, 'rgba(255,255,255,0.13)');
  topStrip.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topStrip;
  ctx.fillRect(x, y, w, h * 0.28);

  if (sheen !== null) {
    const sx = lerp(x - w * 0.7, x + w * 1.45, sheen);
    const sg = ctx.createLinearGradient(sx - 110, y, sx + 110, y + h * 0.7);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.18)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  const rim = ctx.createLinearGradient(x, y, x + w, y + h);
  rim.addColorStop(0, `rgba(255,255,255,${clamp(borderAlpha + 0.18).toFixed(3)})`);
  rim.addColorStop(0.35, colorWithAlpha(accent, borderAlpha));
  rim.addColorStop(0.75, 'rgba(255,255,255,0.12)');
  rim.addColorStop(1, colorWithAlpha(accent2, borderAlpha * 0.78));
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// CRISP VECTOR ICONS (zero emoji font quirks!)
// ============================================================================

function drawCheckCircle(ctx, cx, cy, r, progress = 1, color = '#10b981') {
  const p = clamp(progress, 0, 1);
  if (p <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(lerp(0.4, 1, EASE_EXPO_OUT(p)), lerp(0.4, 1, EASE_EXPO_OUT(p)));
  ctx.fillStyle = colorWithAlpha(color, 0.22);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(3, r * 0.18);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.04);
  ctx.lineTo(-r * 0.10, r * 0.34);
  ctx.lineTo(r * 0.44, -r * 0.30);
  ctx.stroke();
  ctx.restore();
}

function drawRedXBadge(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(244, 63, 94, 0.20)';
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const d = r * 0.38;
  ctx.strokeStyle = '#fecdd3';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-d, -d);
  ctx.lineTo(d, d);
  ctx.moveTo(d, -d);
  ctx.lineTo(-d, d);
  ctx.stroke();
  ctx.restore();
}

function drawGitHubIcon(ctx, cx, cy, r, color = '#f8fafc') {
  // Stylized crisp vector GitHub emblem (circle badge + ears + silhouette)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0a0f1d';
  // Head & body silhouette inside emblem
  ctx.beginPath();
  ctx.ellipse(0, r * 0.10, r * 0.56, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(-r * 0.44, -r * 0.10);
  ctx.lineTo(-r * 0.48, -r * 0.50);
  ctx.lineTo(-r * 0.14, -r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.44, -r * 0.10);
  ctx.lineTo(r * 0.48, -r * 0.50);
  ctx.lineTo(r * 0.14, -r * 0.28);
  ctx.closePath();
  ctx.fill();
  // Lower torso stem connecting to bottom edge
  ctx.beginPath();
  ctx.roundRect(-r * 0.26, r * 0.36, r * 0.52, r * 0.64, r * 0.12);
  ctx.fill();
  // Subtle eye dots
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-r * 0.20, r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.20, r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAntigravityIcon(ctx, cx, cy, r, tSec = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#22d3ee');
  g.addColorStop(0.5, '#6366f1');
  g.addColorStop(1, '#a855f7');

  // Subtle rotating orbit ring
  ctx.save();
  ctx.rotate(tSec * 0.9);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.15, r * 0.50, -0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Floating sleek upward prism "A" glyph
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.86);
  ctx.lineTo(r * 0.72, r * 0.68);
  ctx.lineTo(r * 0.32, r * 0.68);
  ctx.lineTo(0, -r * 0.08);
  ctx.lineTo(-r * 0.32, r * 0.68);
  ctx.lineTo(-r * 0.72, r * 0.68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(0, r * 0.36, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawForkIcon(ctx, cx, cy, s, color = '#f8fafc') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  // Left & right top branch dots + bottom trunk dot
  ctx.beginPath();
  ctx.arc(-s * 0.38, -s * 0.38, s * 0.16, 0, Math.PI * 2);
  ctx.arc(s * 0.38, -s * 0.38, s * 0.16, 0, Math.PI * 2);
  ctx.arc(0, s * 0.42, s * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.38, -s * 0.22);
  ctx.quadraticCurveTo(-s * 0.38, s * 0.08, 0, s * 0.08);
  ctx.quadraticCurveTo(s * 0.38, s * 0.08, s * 0.38, -s * 0.22);
  ctx.moveTo(0, s * 0.08);
  ctx.lineTo(0, s * 0.26);
  ctx.stroke();
  ctx.restore();
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCursorPointer(ctx, x, y, scale = 1, clickPulse = 0) {
  ctx.save();
  ctx.translate(x, y);
  const s = scale * (1 - clickPulse * 0.14);
  ctx.scale(s, s);
  // Subtle glow behind pointer tip
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
  g.addColorStop(0, 'rgba(34,211,238,0.65)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 42);
  ctx.lineTo(11, 32);
  ctx.lineTo(20, 49);
  ctx.lineTo(28, 45);
  ctx.lineTo(19, 28);
  ctx.lineTo(33, 27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Shared step header: sleek pill tag + bold Cairo headline safely inside 9:16 margins. */
function drawTopHeader(ctx, w, stepLabel, headline, enterP, accent = '#22d3ee') {
  const e = EASE_EXPO_OUT(clamp(enterP, 0, 1));
  const yOff = lerp(-34, 0, e);
  ctx.save();
  ctx.globalAlpha = clamp(e * 1.2);
  ctx.translate(w * 0.5, 224 + yOff);

  // Small pill label above title
  if (stepLabel) {
    ctx.direction = 'rtl';
    ctx.font = `700 24px ${FONT_AR}`;
    const pw = Math.max(190, ctx.measureText(stepLabel).width + 64);
    drawGlassCard(ctx, -pw * 0.5, -62, pw, 48, 24, {
      accent,
      accent2: '#8b5cf6',
      fillAlpha: 0.12,
      borderAlpha: 0.48,
      glowStrength: 0.22,
    });
    drawFourPointStar(ctx, pw * 0.5 - 24, -38, 8, 3, accent);
    ctx.fillStyle = '#e0f2fe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stepLabel, -8, -37);
  }

  // Main Arabic headline constrained comfortably inside 920px
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fs = 52;
  ctx.font = `800 ${fs}px ${FONT_AR}`;
  while (ctx.measureText(headline).width > 900 && fs > 34) {
    fs -= 2;
    ctx.font = `800 ${fs}px ${FONT_AR}`;
  }
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(headline, 0, 32);

  // Thin glowing divider accent under header
  const lw = 220 * e;
  const lg = ctx.createLinearGradient(-lw * 0.5, 0, lw * 0.5, 0);
  lg.addColorStop(0, 'rgba(34,211,238,0)');
  lg.addColorStop(0.5, accent);
  lg.addColorStop(1, 'rgba(139,92,246,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-lw * 0.5, 76, lw, 3);
  ctx.restore();
}

// ============================================================================
// SCENE 1 (0.0s - 3.5s): HOOK
// ============================================================================
function renderB1(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  const cols = drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.48, 1.15);

  // Breathing halo rings
  ctx.save();
  const r = 270 + Math.sin(globalT * 2.1) * 20;
  ctx.strokeStyle = rgbaRgb(cols.c1, 0.16);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.47, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgbaRgb(cols.c2, 0.12);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.47, r + 90, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const enter = EASE_EXPO_OUT(clamp((localT - 0.10) / 0.72));
  const exit = EASE_SMOOTH(clamp((localT - 3.16) / 0.34));
  const zoom = lerp(0.90, 1.0, enter) + localT * 0.015 + exit * 0.08;
  const alpha = clamp(enter * 1.2) * (1 - exit * 0.85);
  const riseY = lerp(58, 0, enter) - exit * 40;

  // Eyebrow pill
  drawTopHeader(ctx, w, 'دليل سريع · بدون تعقيد', '', enter * (1 - exit), '#22d3ee');

  // Big glowing hook title
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w * 0.5, h * 0.44 + riseY);
  ctx.scale(zoom, zoom);
  const blur = (1 - enter) * 14 + exit * 10;
  if (blur > 0.35) ctx.filter = `blur(${blur.toFixed(1)}px)`;

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `900 78px ${FONT_AR}`;
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('موشن جرافيك احترافي', 0, -56);

  const grad = ctx.createLinearGradient(-320, 48, 320, 62);
  grad.addColorStop(0, '#10b981');
  grad.addColorStop(0.5, '#f0f9ff');
  grad.addColorStop(1, '#22d3ee');
  ctx.font = `900 88px ${FONT_AR}`;
  ctx.fillStyle = grad;
  ctx.fillText('من هاتفك فقط!', 0, 56);
  ctx.filter = 'none';
  ctx.restore();

  // Two bouncy glass badges with soft red X
  const badges = [
    { text: 'بدون كمبيوتر', delay: 1.10, xOff: 225 },
    { text: 'بدون After Effects', delay: 1.38, xOff: -225 },
  ];
  // Stack cleanly side-by-side at comfortable widths
  for (let i = 0; i < badges.length; i++) {
    const b = badges[i];
    const sp = spring(Math.max(0, localT - b.delay), SPRING_PRESETS.bouncy);
    if (sp <= 0.01) continue;
    const bw = i === 0 ? 372 : 448;
    const bh = 96;
    const bx = w * 0.5 + (i === 0 ? 226 : -226) * (0) ;
    // Centered stacked rows look much cleaner and guarantee zero edge crowding!
    const rowY = h * 0.61 + i * 124 + Math.sin(globalT * 2.4 + i) * 5;
    const scB = lerp(0.55, 1.0, clamp(sp, 0, 1.12));

    ctx.save();
    ctx.globalAlpha = clamp(sp * 2.2) * (1 - exit);
    ctx.translate(w * 0.5, rowY);
    ctx.scale(scB, scB);
    drawGlassCard(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 30, {
      accent: '#fb7185',
      accent2: '#8b5cf6',
      fillAlpha: 0.13,
      borderAlpha: 0.52,
      glowStrength: 0.28,
      sheen: (globalT * 0.55 + i * 0.5) % 1.4,
    });
    drawRedXBadge(ctx, bw * 0.5 - 48, 0, 24);
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe4e6';
    ctx.font = `800 36px ${FONT_AR}`;
    ctx.fillText(b.text, -24, 2);
    ctx.restore();
  }
}

// ============================================================================
// SCENE 2 (3.5s - 7.5s): STEP 1 — FORK ON GITHUB (inspection at 5.5s = localT 2.0s!)
// ============================================================================
function renderB2(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.52, 1.16);
  drawTransitionSweep(ctx, w, h, localT, '#22d3ee');

  drawTopHeader(ctx, w, 'الخطوة 1 من 5', '1. انسخ المهارة إلى حسابك في GitHub', clamp(localT / 0.55), '#22d3ee');

  const cardEnter = spring(Math.max(0, localT - 0.12), SPRING_PRESETS.snappy);
  const exit = EASE_SMOOTH(clamp((localT - 3.68) / 0.32));

  // Click timing: cursor arrives ~1.72s, clicks at 1.84s (5.34s global) -> vivid emerald pulse at 5.5s!
  const clickDt = localT - 1.84;
  const clicked = clickDt >= 0;
  const btnPulse = clickDt >= 0 ? clamp(clickDt / 0.85) : 0;
  const btnPress = clickDt >= -0.06 && clickDt < 0.08 ? 1 - Math.abs(clickDt) / 0.08 : 0;
  const greenBlend = clicked ? EASE_EXPO_OUT(clamp(clickDt / 0.28)) : 0;

  // Dynamic zooming camera gently focuses toward Fork button around click
  const camZoom = lerp(0.92, 1.05, EASE_EXPO_OUT(clamp(localT / 1.8))) + (clicked ? 0.03 * (1 - clamp((clickDt - 0.3) / 1.5)) : 0) - exit * 0.08;
  const camPanX = lerp(0, 26, EASE_SMOOTH(clamp((localT - 0.9) / 1.1))) * (1 - exit);
  const tilt = lerp(0.035, -0.025, EASE_SMOOTH(clamp(localT / 3.2)));

  ctx.save();
  ctx.globalAlpha = clamp(cardEnter * 1.8) * (1 - exit * 0.9);
  ctx.translate(w * 0.5 + camPanX, h * 0.55);
  ctx.scale(camZoom * lerp(0.84, 1.0, clamp(cardEnter, 0, 1.05)), camZoom * lerp(0.84, 1.0, clamp(cardEnter, 0, 1.05)));
  ctx.transform(1, tilt * 0.28, -tilt * 0.14, 1, 0, 0);

  const cw = 876;
  const ch = 712;
  const cx0 = -cw * 0.5;
  const cy0 = -ch * 0.5;

  drawGlassCard(ctx, cx0, cy0, cw, ch, 40, {
    accent: clicked ? '#10b981' : '#38bdf8',
    accent2: '#8b5cf6',
    fillAlpha: 0.12,
    borderAlpha: 0.52,
    glowStrength: 0.38 + (1 - btnPulse) * (clicked ? 0.32 : 0),
    sheen: (localT * 0.35) % 1.5,
    extrudeX: -tilt * 90,
    extrudeY: 12,
  });

  // Repo header row (GitHub icon + repo name)
  drawGitHubIcon(ctx, cx0 + 70, cy0 + 82, 34, '#f8fafc');
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(148, 163, 184, 0.88)';
  ctx.font = `600 22px ${FONT_MONO}`;
  ctx.fillText('github.com /', cx0 + 122, cy0 + 62);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 32px ${FONT_MONO}`;
  ctx.fillText('antigravity-animation-skill', cx0 + 122, cy0 + 100);

  // Subtle horizontal divider
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(cx0 + 36, cy0 + 148, cw - 72, 2);

  // Repo metadata pills (MIT, Public, Star) + Fork CTA button
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx0 + 44, cy0 + 178, 128, 52, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 21px ${FONT_AR}`;
  ctx.textAlign = 'center';
  ctx.fillText('Public', cx0 + 108, cy0 + 205);

  ctx.beginPath();
  ctx.roundRect(cx0 + 188, cy0 + 178, 134, 52, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('★ MIT', cx0 + 255, cy0 + 205);

  // FORK BUTTON (right side of header action bar)
  const forkX = cx0 + cw - 252;
  const forkY = cy0 + 168;
  const forkW = 208;
  const forkH = 74;
  const forkCX = forkX + forkW * 0.5;
  const forkCY = forkY + forkH * 0.5;

  // Expanding luminous ripple wave on click (vivid at 5.5s!)
  if (clicked && btnPulse < 1) {
    for (const off of [0, 0.22]) {
      const rp = clamp((btnPulse - off) / 0.78);
      if (rp <= 0) continue;
      ctx.save();
      ctx.strokeStyle = `rgba(52, 211, 153, ${((1 - rp) * 0.92).toFixed(3)})`;
      ctx.lineWidth = lerp(8, 1.5, rp);
      ctx.beginPath();
      ctx.roundRect(
        forkX - rp * 95,
        forkY - rp * 65,
        forkW + rp * 190,
        forkH + rp * 130,
        24 + rp * 26
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(forkCX, forkCY);
  const fScale = 1 - btnPress * 0.12 + (clicked ? Math.sin(clamp(clickDt / 0.35) * Math.PI) * 0.08 : 0);
  ctx.scale(fScale, fScale);
  const bgCol = lerpHex('#1e293b', '#10b981', greenBlend);
  const bdCol = lerpHex('#38bdf8', '#6ee7b7', greenBlend);
  ctx.fillStyle = bgCol;
  ctx.strokeStyle = bdCol;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-forkW * 0.5, -forkH * 0.5, forkW, forkH, 20);
  ctx.fill();
  ctx.stroke();

  if (clicked && greenBlend > 0.3) {
    drawCheckCircle(ctx, -56, 0, 16, greenBlend, '#052e16');
  } else {
    drawForkIcon(ctx, -50, 0, 26, '#e0f2fe');
  }
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 28px ${FONT_AR}`;
  ctx.fillText(greenBlend > 0.45 ? 'Forked' : 'Fork', 16, 2);
  ctx.restore();

  // Glass repo file browser rows inside card (gives authentic GitHub depth!)
  const files = [
    { name: 'SKILL.md', tag: 'تعليمات المهارة', col: '#22d3ee' },
    { name: 'engine/studio.html', tag: 'محرك Cairo RTL', col: '#8b5cf6' },
    { name: 'scripts/sfx_studio.py', tag: 'مؤثرات صوتية', col: '#10b981' },
    { name: 'scripts/render_video.py', tag: 'تصدير MP4 السحابي', col: '#fbbf24' },
  ];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const rowY = cy0 + 286 + i * 82;
    const rowAlpha = clamp((localT - 0.30 - i * 0.12) / 0.35);
    ctx.save();
    ctx.globalAlpha = rowAlpha;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx0 + 40, rowY, cw - 80, 66, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = f.col;
    ctx.beginPath();
    ctx.arc(cx0 + 74, rowY + 33, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillText(f.name, cx0 + 98, rowY + 34);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
    ctx.font = `600 21px ${FONT_AR}`;
    ctx.fillText(f.tag, cx0 + cw - 62, rowY + 34);
    ctx.restore();
  }

  // Confirmation pill after Fork click
  if (greenBlend > 0.15) {
    ctx.save();
    ctx.globalAlpha = greenBlend;
    ctx.direction = 'rtl';
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-216, cy0 + ch - 78, 432, 50, 25);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d1fae5';
    ctx.font = `700 23px ${FONT_AR}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('تم نسخ المهارة إلى حسابك بنجاح', 0, cy0 + ch - 53);
    ctx.restore();
  }

  // Glowing pointer cursor travelling smoothly to Fork button and clicking
  const curP = EASE_SMOOTH(clamp((localT - 0.55) / 1.18));
  const curX = lerp(cx0 + 180, forkCX + 56, curP);
  const curY = lerp(cy0 + 500, forkCY + 24, curP);
  if (localT > 0.45) {
    drawCursorPointer(ctx, curX, curY, 1.08, btnPress);
  }

  ctx.restore();
}

// ============================================================================
// SCENE 3 (7.5s - 11.5s): STEP 2 — CONNECT GITHUB <-> ANTIGRAVITY
// ============================================================================
function renderB3(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.50, 1.2);
  drawTransitionSweep(ctx, w, h, localT, '#8b5cf6');

  drawTopHeader(ctx, w, 'الخطوة 2 من 5', '2. اربط المستودع بـ Antigravity السحابي', clamp(localT / 0.55), '#8b5cf6');

  const exit = EASE_SMOOTH(clamp((localT - 3.68) / 0.32));
  const pullBack = lerp(1.09, 1.0, EASE_EXPO_OUT(clamp(localT / 0.95)));
  const cardSp = spring(Math.max(0, localT - 0.14), SPRING_PRESETS.snappy);

  ctx.save();
  ctx.globalAlpha = clamp(cardSp * 2.0) * (1 - exit * 0.9);
  ctx.translate(w * 0.5, h * 0.55);
  ctx.scale(pullBack * lerp(0.88, 1, clamp(cardSp, 0, 1.04)), pullBack * lerp(0.88, 1, clamp(cardSp, 0, 1.04)));

  const cw = 876;
  const ch = 680;
  drawGlassCard(ctx, -cw * 0.5, -ch * 0.5, cw, ch, 44, {
    accent: '#3b82f6',
    accent2: '#8b5cf6',
    fillAlpha: 0.12,
    borderAlpha: 0.52,
    glowStrength: 0.42,
    sheen: (globalT * 0.32) % 1.45,
    extrudeX: Math.sin(globalT * 0.9) * 6,
    extrudeY: 12,
  });

  // Top connection diagram: GitHub node <==== pulsing beam ====> Antigravity node
  const nodeY = -148;
  const leftX = -224;
  const rightX = 224;
  const beamP = EASE_EXPO_OUT(clamp((localT - 0.25) / 0.9));

  // Beam track
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(leftX + 74, nodeY);
  ctx.lineTo(rightX - 74, nodeY);
  ctx.stroke();

  const bGrad = ctx.createLinearGradient(leftX + 74, 0, rightX - 74, 0);
  bGrad.addColorStop(0, '#f8fafc');
  bGrad.addColorStop(0.5, '#38bdf8');
  bGrad.addColorStop(1, '#a855f7');
  ctx.strokeStyle = bGrad;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(leftX + 74, nodeY);
  ctx.lineTo(lerp(leftX + 74, rightX - 74, beamP), nodeY);
  ctx.stroke();

  // Traveling luminous pulse beads along the link line
  for (let i = 0; i < 3; i++) {
    const u = ((globalT * 0.95 + i * 0.33) % 1) * beamP;
    const px = lerp(leftX + 74, rightX - 74, u);
    const pg = ctx.createRadialGradient(px, nodeY, 2, px, nodeY, 24);
    pg.addColorStop(0, 'rgba(224,242,254,0.95)');
    pg.addColorStop(0.5, 'rgba(56,189,248,0.45)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, nodeY, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // GitHub node glass badge
  drawGlassCard(ctx, leftX - 78, nodeY - 78, 156, 156, 36, {
    accent: '#94a3b8', accent2: '#38bdf8', fillAlpha: 0.14, borderAlpha: 0.48, glowStrength: 0.25,
  });
  drawGitHubIcon(ctx, leftX, nodeY, 44, '#f8fafc');
  ctx.fillStyle = '#cbd5e1';
  ctx.direction = 'ltr';
  ctx.font = `700 22px ${FONT_AR}`;
  ctx.textAlign = 'center';
  ctx.fillText('GitHub', leftX, nodeY + 108);

  // Antigravity node glass badge
  drawGlassCard(ctx, rightX - 78, nodeY - 78, 156, 156, 36, {
    accent: '#38bdf8', accent2: '#8b5cf6', fillAlpha: 0.16, borderAlpha: 0.56, glowStrength: 0.38,
  });
  drawAntigravityIcon(ctx, rightX, nodeY, 46, globalT);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = `700 22px ${FONT_AR}`;
  ctx.fillText('Antigravity', rightX, nodeY + 108);

  // Active repo selection card with blue checkmark
  const selP = EASE_EXPO_OUT(clamp((localT - 1.15) / 0.55));
  const selY = 38;
  ctx.save();
  ctx.globalAlpha = clamp(selP * 1.3);
  ctx.translate(0, lerp(24, 0, selP));
  drawGlassCard(ctx, -372, selY, 744, 118, 26, {
    accent: '#3b82f6',
    accent2: '#22d3ee',
    fillAlpha: 0.18,
    borderAlpha: 0.72,
    glowStrength: 0.32,
  });
  drawCheckCircle(ctx, 314, selY + 59, 25, selP, '#3b82f6');
  ctx.direction = 'ltr';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillText('antigravity-animation-skill', 268, selY + 42);
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#93c5fd';
  ctx.font = `600 22px ${FONT_AR}`;
  ctx.fillText('مستودع متصل وجاهز للتشغيل السحابي', 268, selY + 84);
  ctx.restore();

  // Glowing blue button: "Continue in Remote"
  const btnP = EASE_EXPO_OUT(clamp((localT - 1.65) / 0.55));
  const btnGlowPulse = localT > 2.2 ? 0.5 + 0.5 * Math.sin(globalT * 6.0) : 0.25;
  const btnY = 204;
  ctx.save();
  ctx.globalAlpha = clamp(btnP * 1.4);
  const bw = 620;
  const bh = 96;
  const btnScale = 1 + (localT > 2.3 ? Math.sin(clamp((localT - 2.3) / 0.45) * Math.PI) * 0.04 : 0);
  ctx.translate(0, btnY + bh * 0.5);
  ctx.scale(btnScale, btnScale);

  const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 380);
  aura.addColorStop(0, `rgba(59,130,246,${(0.38 + btnGlowPulse * 0.32).toFixed(3)})`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(-400, -140, 800, 280);

  const bG = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
  bG.addColorStop(0, '#2563eb');
  bG.addColorStop(1, '#38bdf8');
  ctx.fillStyle = bG;
  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 28);
  ctx.fill();
  ctx.stroke();

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 32px ${FONT_AR}`;
  ctx.fillText('Continue in Remote  →', 0, 2);
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// SCENE 4 (11.5s - 15.5s): STEP 3 — 3D TILTED GLASS TERMINAL (inspection at 13.5s = localT 2.0s!)
// ============================================================================
function renderB4(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.52, 1.18);
  drawTransitionSweep(ctx, w, h, localT, '#10b981');

  drawTopHeader(ctx, w, 'الخطوة 3 من 5', '3. جهّز السحابة بأمر واحد', clamp(localT / 0.55), '#10b981');

  const enterSp = spring(Math.max(0, localT - 0.10), SPRING_PRESETS.snappy);
  const exit = EASE_SMOOTH(clamp((localT - 3.68) / 0.32));

  // Subtle 3D tilt & camera zoom tracking the 3 lines downward
  const tiltYaw = lerp(0.085, -0.055, EASE_SMOOTH(clamp(localT / 3.4)));
  const tiltPitch = lerp(0.06, -0.02, EASE_SMOOTH(clamp(localT / 3.4)));
  const camZoom = lerp(0.95, 1.04, EASE_SMOOTH(clamp(localT / 2.8))) - exit * 0.08;
  const panY = lerp(24, -18, EASE_SMOOTH(clamp(localT / 2.4)));

  ctx.save();
  ctx.globalAlpha = clamp(enterSp * 1.8) * (1 - exit * 0.9);
  ctx.translate(w * 0.5, h * 0.55 + panY);
  ctx.scale(camZoom * lerp(0.86, 1, clamp(enterSp, 0, 1.04)), camZoom * lerp(0.86, 1, clamp(enterSp, 0, 1.04)));
  ctx.transform(1 - Math.abs(tiltYaw) * 0.14, tiltYaw * 0.30, tiltPitch * 0.22, 1, 0, 0);

  const cw = 874;
  const ch = 640;
  const x0 = -cw * 0.5;
  const y0 = -ch * 0.5;

  drawGlassCard(ctx, x0, y0, cw, ch, 38, {
    accent: '#10b981',
    accent2: '#22d3ee',
    fillAlpha: 0.10,
    borderAlpha: 0.52,
    glowStrength: 0.38,
    sheen: (localT * 0.38) % 1.45,
    extrudeX: -tiltYaw * 95,
    extrudeY: 14,
  });

  // Terminal header bar + 3 window dots
  ctx.fillStyle = 'rgba(2, 6, 16, 0.52)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, cw - 4, 72, [36, 36, 0, 0]);
  ctx.fill();
  for (const [dx, col] of [[44, '#fb7185'], [74, '#fbbf24'], [104, '#34d399']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x0 + dx, y0 + 38, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = `600 22px ${FONT_MONO}`;
  ctx.fillText('cloud@antigravity: ~/studio', 10, y0 + 39);

  // Command prompt line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#34d399';
  ctx.font = `700 23px ${FONT_MONO}`;
  ctx.fillText('$ setup-cloud --arabic --sfx', x0 + 46, y0 + 124);

  // 3 sequential lines with crisp green checkmarks (all 3 clearly visible by 13.5s = localT 2.0s!)
  const lines = [
    { text: 'تثبيت محرك الريندر FFmpeg', delay: 0.32 },
    { text: 'تفعيل خط Cairo ودعم العربية RTL', delay: 1.00 },
    { text: 'توليد المؤثرات الصوتية تلقائياً', delay: 1.68 },
  ];

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const p = EASE_EXPO_OUT(clamp((localT - ln.delay) / 0.42));
    if (p <= 0.01) continue;
    const rowY = y0 + 216 + i * 116;

    ctx.save();
    ctx.globalAlpha = clamp(p * 1.25);
    ctx.translate(lerp(36, 0, p), rowY);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.36)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x0 + 42, -40, cw - 84, 80, 20);
    ctx.fill();
    ctx.stroke();

    // Crisp green vector checkmark on RIGHT side (RTL start)
    drawCheckCircle(ctx, x0 + cw - 92, 0, 24, p, '#10b981');

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 32px ${FONT_AR}`;
    ctx.fillText(ln.text, x0 + cw - 134, 2);
    ctx.restore();
  }

  // Bottom live status bar inside terminal
  const barP = clamp((localT - 0.25) / 2.2);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(x0 + 46, y0 + ch - 78, cw - 92, 16, 8);
  ctx.fill();
  const bg = ctx.createLinearGradient(x0 + 46, 0, x0 + cw - 46, 0);
  bg.addColorStop(0, '#22d3ee');
  bg.addColorStop(1, '#10b981');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x0 + 46, y0 + ch - 78, (cw - 92) * barP, 16, 8);
  ctx.fill();

  if (barP > 0.96) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = `700 20px ${FONT_MONO}`;
    ctx.fillText('READY  •  ALL CHECKS PASSED', x0 + 46, y0 + ch - 36);
  }
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// SCENE 5 (15.5s - 19.5s): STEP 4 — PROMPT TYPING -> CLOUD RENDER PROGRESS 0%-100%
// ============================================================================
function renderB5(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.52, 1.22);
  drawTransitionSweep(ctx, w, h, localT, '#22d3ee');

  drawTopHeader(ctx, w, 'الخطوة 4 من 5', '4. اكتب فكرتك ودع السحابة تصدّر الفيديو', clamp(localT / 0.55), '#22d3ee');

  const exit = EASE_SMOOTH(clamp((localT - 3.68) / 0.32));
  const typeStart = 0.28;
  const typeDur = 1.40;
  const typeP = clamp((localT - typeStart) / typeDur);
  const gCount = Math.min(PROMPT_GRAPHEMES.length, Math.floor(typeP * (PROMPT_GRAPHEMES.length + 0.4)));
  const typed = PROMPT_GRAPHEMES.slice(0, gCount).join('');

  const pressDt = localT - 1.84;
  const burstP = clamp((localT - 1.90) / 0.38);

  // Phase A: Frosted glass prompt input -> explodes into Phase B progress card
  if (burstP < 0.98) {
    const inpSp = spring(Math.max(0, localT - 0.10), SPRING_PRESETS.snappy);
    const collapse = EASE_SMOOTH(burstP);
    const boxW = lerp(180, 886, clamp(inpSp, 0, 1.05)) * (1 - collapse * 0.35);
    const boxH = 152 * (1 - collapse * 0.25);
    const btnScale = pressDt >= -0.06 && pressDt < 0.08 ? 0.85 : 1.0;

    ctx.save();
    ctx.globalAlpha = clamp(inpSp * 2.0) * (1 - collapse);
    ctx.translate(w * 0.5, h * 0.52);
    ctx.scale(lerp(0.95, 1.03, typeP), lerp(0.95, 1.03, typeP));

    drawGlassCard(ctx, -boxW * 0.5, -boxH * 0.5, boxW, boxH, 42, {
      accent: pressDt >= 0 ? '#a855f7' : '#22d3ee',
      accent2: '#8b5cf6',
      fillAlpha: 0.14,
      borderAlpha: 0.58,
      glowStrength: 0.42,
      sheen: (localT * 0.55) % 1.4,
      extrudeY: 12,
    });

    if (inpSp > 0.65) {
      const textRightX = boxW * 0.5 - 48;
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 36px ${FONT_AR}`;
      ctx.fillText(typed, textRightX, 2);

      const tw = ctx.measureText(typed).width;
      const caretX = textRightX - tw - 10;
      if (pressDt < 0.06) {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.roundRect(caretX - 2.5, -24, 5, 48, 3);
        ctx.fill();
      }

      // Send button on left side (RTL end)
      const bx = -boxW * 0.5 + 68;
      ctx.save();
      ctx.translate(bx, 0);
      ctx.scale(btnScale, btnScale);
      const g = ctx.createLinearGradient(-44, -44, 44, 44);
      g.addColorStop(0, pressDt >= 0 ? '#ec4899' : '#22d3ee');
      g.addColorStop(1, '#7c3aed');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(-12, 0);
      ctx.moveTo(-2, -11);
      ctx.lineTo(-13, 0);
      ctx.lineTo(-2, 11);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Burst ripple ring at press moment
  if (localT >= 1.88 && localT < 2.55) {
    const k = clamp((localT - 1.88) / 0.67);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(34,211,238,${((1 - k) * 0.85).toFixed(3)})`;
    ctx.lineWidth = lerp(12, 2, k);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, lerp(60, 620, EASE_EXPO_OUT(k)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Phase B: Glowing Cloud Progress Card (0% -> 100%)
  if (localT >= 1.94) {
    const sp = spring(localT - 1.94, SPRING_PRESETS.bouncy);
    const prog = EASE_SMOOTH(clamp((localT - 2.02) / 1.58));
    const pct = Math.round(prog * 100);
    const cw = 876;
    const ch = 410;

    ctx.save();
    ctx.globalAlpha = clamp(sp * 2.0) * (1 - exit * 0.9);
    ctx.translate(w * 0.5, h * 0.52);
    ctx.scale(lerp(0.66, 1.0, clamp(sp, 0, 1.08)), lerp(0.66, 1.0, clamp(sp, 0, 1.08)));

    drawGlassCard(ctx, -cw * 0.5, -ch * 0.5, cw, ch, 44, {
      accent: pct >= 100 ? '#10b981' : '#22d3ee',
      accent2: '#8b5cf6',
      fillAlpha: 0.14,
      borderAlpha: 0.58,
      glowStrength: 0.44,
      sheen: prog,
      extrudeY: 14,
    });

    // Status label
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 32px ${FONT_MONO}`;
    ctx.fillText(pct >= 100 ? 'Render Complete  ✓' : 'Rendering MP4 in Cloud...', 0, -96);

    // Big percentage readout
    const pctGrad = ctx.createLinearGradient(-160, -24, 160, 24);
    pctGrad.addColorStop(0, '#22d3ee');
    pctGrad.addColorStop(0.5, '#f8fafc');
    pctGrad.addColorStop(1, '#10b981');
    ctx.fillStyle = pctGrad;
    ctx.font = `900 84px ${FONT_AR}`;
    ctx.fillText(`${pct}%`, 0, -6);

    // Glowing progress bar track + fill
    const bx = -cw * 0.5 + 64;
    const bw = cw - 128;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.roundRect(bx, 78, bw, 30, 15);
    ctx.fill();

    const fGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    fGrad.addColorStop(0, '#22d3ee');
    fGrad.addColorStop(0.55, '#8b5cf6');
    fGrad.addColorStop(1, '#10b981');
    ctx.fillStyle = fGrad;
    const fillW = Math.max(24, bw * prog);
    ctx.beginPath();
    ctx.roundRect(bx, 78, fillW, 30, 15);
    ctx.fill();

    // Glowing tip bead on progress bar
    const tipG = ctx.createRadialGradient(bx + fillW, 93, 2, bx + fillW, 93, 34);
    tipG.addColorStop(0, 'rgba(255,255,255,0.92)');
    tipG.addColorStop(0.45, 'rgba(34,211,238,0.55)');
    tipG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tipG;
    ctx.beginPath();
    ctx.arc(bx + fillW, 93, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillText(`1080x1920  •  H.264 / AAC  •  ${Math.round(prog * 720)}/720 frames`, 0, 144);
    ctx.restore();
  }
}

// ============================================================================
// SCENE 6 (19.5s - 24.0s): STEP 5 — PUSH/DOWNLOAD TO PHONE + OUTRO (inspect 21.0s = localT 1.5s!)
// ============================================================================
function renderB6(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;
  drawBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.50, 1.25);
  drawTransitionSweep(ctx, w, h, localT, '#10b981');

  // Phase A (0.0 - 2.5s = 19.5 - 22.0s): File -> Download Raw -> Smartphone with checkmark
  const mergeP = EASE_SMOOTH(clamp((localT - 2.38) / 0.42));
  const phaseAAlpha = 1 - mergeP;

  if (phaseAAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = phaseAAlpha;
    drawTopHeader(ctx, w, 'الخطوة 5 من 5', '5. ارفع لـ GitHub وحمّل الفيديو لهاتفك', clamp(localT / 0.55), '#10b981');

    const enterSp = spring(Math.max(0, localT - 0.08), SPRING_PRESETS.snappy);
    const glide = EASE_SMOOTH(clamp((localT - 0.25) / 1.05));
    const doneP = EASE_EXPO_OUT(clamp((localT - 1.18) / 0.42));

    // Scale gently toward center during outro merge
    ctx.translate(w * 0.5, h * 0.56);
    ctx.scale(lerp(1, 0.72, mergeP), lerp(1, 0.72, mergeP));

    // 1. Top file glass card: exports/video.mp4
    const fileY = lerp(-298, -260, clamp(enterSp, 0, 1.05)) + glide * 32;
    drawGlassCard(ctx, -310, fileY - 62, 620, 124, 30, {
      accent: '#22d3ee',
      accent2: '#8b5cf6',
      fillAlpha: 0.14,
      borderAlpha: 0.58,
      glowStrength: 0.34,
      sheen: (globalT * 0.55) % 1.4,
    });
    // Mini MP4 film icon
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-276, fileY - 36, 72, 72, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(-250, fileY - 14);
    ctx.lineTo(-226, fileY);
    ctx.lineTo(-250, fileY + 14);
    ctx.closePath();
    ctx.fill();

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 30px ${FONT_MONO}`;
    ctx.fillText('exports/video.mp4', -182, fileY - 12);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 19px ${FONT_MONO}`;
    ctx.fillText('1080×1920  •  H.264 / AAC  •  READY', -182, fileY + 26);

    // 2. Luminous vertical transfer beam passing through Download Raw button into phone
    const lineGrad = ctx.createLinearGradient(0, -162, 0, 132);
    lineGrad.addColorStop(0, '#22d3ee');
    lineGrad.addColorStop(0.5, '#8b5cf6');
    lineGrad.addColorStop(1, '#10b981');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = -globalT * 60;
    ctx.beginPath();
    ctx.moveTo(0, -162);
    ctx.lineTo(0, 124);
    ctx.stroke();
    ctx.setLineDash([]);

    // Middle glowing pill button: Download Raw
    const dlY = -36;
    drawGlassCard(ctx, -186, dlY - 40, 372, 80, 40, {
      accent: '#8b5cf6',
      accent2: '#22d3ee',
      fillAlpha: 0.22,
      borderAlpha: 0.72,
      glowStrength: 0.42,
    });
    // Crisp vector download arrow
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-124, dlY - 16);
    ctx.lineTo(-124, dlY + 10);
    ctx.moveTo(-136, dlY - 1);
    ctx.lineTo(-124, dlY + 11);
    ctx.lineTo(-112, dlY - 1);
    ctx.moveTo(-140, dlY + 18);
    ctx.lineTo(-108, dlY + 18);
    ctx.stroke();

    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 26px ${FONT_AR}`;
    ctx.fillText('Download Raw', 24, dlY + 2);

    // 3. Sleek smartphone vector mockup at bottom with completed emerald checkmark
    const phY = 252;
    const phW = 246;
    const phH = 382;
    drawGlassCard(ctx, -phW * 0.5, phY - phH * 0.5, phW, phH, 42, {
      accent: doneP > 0.2 ? '#10b981' : '#38bdf8',
      accent2: '#8b5cf6',
      fillAlpha: 0.16,
      borderAlpha: 0.68,
      glowStrength: 0.36 + doneP * 0.28,
      extrudeY: 12,
    });
    // Speaker notch
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.roundRect(-38, phY - phH * 0.5 + 22, 76, 8, 4);
    ctx.fill();

    // Inner screen video preview thumbnail + green completion check
    ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
    ctx.strokeStyle = colorWithAlpha('#10b981', 0.35 + doneP * 0.45);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-phW * 0.5 + 24, phY - 118, phW - 48, 224, 24);
    ctx.fill();
    ctx.stroke();

    drawCheckCircle(ctx, 0, phY - 16, 46, Math.max(0.01, doneP), '#10b981');
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d1fae5';
    ctx.font = `700 22px ${FONT_AR}`;
    ctx.globalAlpha = phaseAAlpha * doneP;
    ctx.fillText('تم الحفظ بالهاتف', 0, phY + 66);

    ctx.restore();
  }

  // Phase B (22.0s - 24.0s, localT 2.5 - 4.5s): Final glowing glass card with diagonal light sweep
  if (localT >= 2.38) {
    drawTransitionSweep(ctx, w, h, localT - 2.46, '#22d3ee');
    const outT = Math.max(0, localT - 2.44);
    const sp = spring(outT, SPRING_PRESETS.snappy);
    const breath = 1 + Math.sin(outT * 2.8) * 0.014;
    const sweep = clamp((outT - 0.15) / 1.45);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.49);

    // Subtle counter-rotating luminous halo rings
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = clamp(sp * 0.9);
    ctx.rotate(globalT * 0.42);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
    ctx.lineWidth = 3;
    ctx.setLineDash([120, 64]);
    ctx.beginPath();
    ctx.arc(0, 0, 415 * clamp(sp, 0, 1.04), 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-globalT * 0.8);
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
    ctx.setLineDash([90, 90]);
    ctx.beginPath();
    ctx.arc(0, 0, 470 * clamp(sp, 0, 1.04), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.globalAlpha = clamp(sp * 1.4);
    ctx.scale(lerp(0.68, 1.0, clamp(sp, 0, 1.06)) * breath, lerp(0.68, 1.0, clamp(sp, 0, 1.06)) * breath);

    const hw = 900;
    const hh = 560;
    drawGlassCard(ctx, -hw * 0.5, -hh * 0.5, hw, hh, 56, {
      accent: '#22d3ee',
      accent2: '#a855f7',
      fillAlpha: 0.15,
      borderAlpha: 0.66,
      glowStrength: 0.58,
      sheen: sweep,
      extrudeY: 14,
    });

    // Small GitHub + Antigravity emblem pair at top of outro card
    drawGitHubIcon(ctx, -46, -148, 26, '#f8fafc');
    ctx.fillStyle = '#38bdf8';
    ctx.font = `700 24px ${FONT_AR}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', 0, -146);
    drawAntigravityIcon(ctx, 48, -148, 27, globalT);

    // Hero outro headline "احفظ الفيديو وجرّبها الآن!"
    const tP = EASE_EXPO_OUT(clamp((outT - 0.18) / 0.58));
    ctx.save();
    ctx.globalAlpha = clamp(tP * 1.2);
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const blur = (1 - tP) * 12;
    if (blur > 0.35) ctx.filter = `blur(${blur.toFixed(1)}px)`;

    const tGrad = ctx.createLinearGradient(-350, -30, 350, 40);
    tGrad.addColorStop(0, '#10b981');
    tGrad.addColorStop(0.5, '#ffffff');
    tGrad.addColorStop(1, '#22d3ee');
    ctx.font = `900 72px ${FONT_AR}`;
    ctx.fillStyle = tGrad;
    ctx.fillText('احفظ الفيديو', 0, -34 + lerp(24, 0, tP));
    ctx.fillText('وجرّبها الآن!', 0, 56 + lerp(24, 0, tP));
    ctx.filter = 'none';
    ctx.restore();

    // Subtle bottom pill CTA
    ctx.save();
    ctx.globalAlpha = clamp((outT - 0.48) / 0.4);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-248, 152, 496, 62, 31);
    ctx.fill();
    ctx.stroke();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 22px ${FONT_MONO}`;
    ctx.fillText('antigravity-animation-skill', 0, 184);
    ctx.restore();

    ctx.restore();
  }
}

export function renderBeat(sc) {
  const { ctx, w, h, beatState } = sc;
  const id = beatState.beat.id;
  if (id === 'B1') renderB1(sc);
  else if (id === 'B2') renderB2(sc);
  else if (id === 'B3') renderB3(sc);
  else if (id === 'B4') renderB4(sc);
  else if (id === 'B5') renderB5(sc);
  else renderB6(sc);
  drawVignette(ctx, w, h, 0.34);
}
