/**
 * Dark Glassmorphism UI — 10s 60fps Vertical (1080x1920) Arabic Motion Graphics.
 * Beats:
 *  - B1 (0.0 - 2.2s): Ambient breathing dark backdrop + snappy blur-fade headline
 *  - B2 (2.2 - 5.5s): Descending light flash -> frosted glass search bar + RTL typing
 *                     + smooth 3D camera tilt tracking text -> send button press pulse
 *  - B3 (5.5 - 8.5s): Smooth burst of 4 colorful glass UI cards on curved Bezier arcs
 *                     with spring stagger, dynamic camera tracking & shifting glow hues
 *  - B4 (8.5 - 10.0s): Cards converge seamlessly into glowing finale showcase frame
 */

import { clamp, cubicBezier, EASING, lerp, seededRnd, spring, SPRING_PRESETS, stagger } from '/engine/core/math.js';
import { colorWithAlpha, drawVignette } from '/engine/core/lighting.js';

const FONT_AR = '"Cairo", Inter, system-ui, sans-serif';
const EASE_SNAPPY_OUT = cubicBezier(0.16, 1.0, 0.30, 1.0);
const EASE_IN_OUT_SMOOTH = cubicBezier(0.42, 0.0, 0.22, 1.0);

const PROMPT_TEXT = 'صمّم واجهة مستقبلية متكاملة';
const PROMPT_GRAPHEMES = splitArabicGraphemes(PROMPT_TEXT);

const CARDS = [
  {
    id: 'colors',
    title: 'نظام ألوان',
    sub: 'تدرجات ذكية متناغمة',
    accent: '#22d3ee',
    accent2: '#3b82f6',
    finalX: 256,
    finalY: -222,
    finalRot: 3.2,
    arcCtrl: { x: 460, y: -420 },
  },
  {
    id: 'grid',
    title: 'هندسة بصرية',
    sub: 'توازن ثلاثي الأبعاد',
    accent: '#a78bfa',
    accent2: '#6366f1',
    finalX: -256,
    finalY: -178,
    finalRot: -3.6,
    arcCtrl: { x: -490, y: -390 },
  },
  {
    id: 'perf',
    title: 'أداء فائق',
    sub: 'استجابة سلسة 60fps',
    accent: '#34d399',
    accent2: '#06b6d4',
    finalX: 248,
    finalY: 282,
    finalRot: -2.6,
    arcCtrl: { x: 520, y: 120 },
  },
  {
    id: 'motion',
    title: 'تفاعل حي',
    sub: 'فيزياء ارتداد ناعمة',
    accent: '#fb7185',
    accent2: '#fbbf24',
    finalX: -248,
    finalY: 326,
    finalRot: 2.9,
    arcCtrl: { x: -500, y: 180 },
  },
];

function splitArabicGraphemes(str) {
  const out = [];
  for (const ch of str) {
    const code = ch.codePointAt(0);
    const isMark = (code >= 0x064b && code <= 0x065f) || code === 0x0670 || code === 0x0640;
    if (isMark && out.length > 0) {
      out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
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
  const r = Math.round(lerp(ca[0], cb[0], k));
  const g = Math.round(lerp(ca[1], cb[1], k));
  const bl = Math.round(lerp(ca[2], cb[2], k));
  return `rgb(${r},${g},${bl})`;
}

function rgbaFromRgb(rgbStr, alpha) {
  return rgbStr.replace('rgb(', 'rgba(').replace(')', `,${clamp(alpha, 0, 1).toFixed(3)})`);
}

function quadBezier(p0, p1, p2, t) {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
}

function pickAmbientColors(globalT) {
  if (globalT < 2.2) {
    const breath = 0.5 + 0.5 * Math.sin(globalT * 2.1);
    return {
      primary: lerpHex('#2563eb', '#38bdf8', breath * 0.65),
      secondary: lerpHex('#6d28d9', '#a855f7', 1 - breath * 0.5),
      tertiary: lerpHex('#0ea5e9', '#818cf8', breath),
    };
  }
  if (globalT < 5.5) {
    const k = clamp((globalT - 2.2) / 3.3);
    return {
      primary: lerpHex('#38bdf8', '#818cf8', k * 0.7),
      secondary: lerpHex('#7c3aed', '#ec4899', Math.sin(k * Math.PI) * 0.45),
      tertiary: lerpHex('#06b6d4', '#3b82f6', k),
    };
  }
  if (globalT < 8.5) {
    const k = (globalT - 5.5) / 3.0;
    const cycle = k * 3.0;
    if (cycle < 1) {
      return {
        primary: lerpHex('#38bdf8', '#22d3ee', cycle),
        secondary: lerpHex('#8b5cf6', '#ec4899', cycle),
        tertiary: lerpHex('#10b981', '#a78bfa', cycle),
      };
    }
    if (cycle < 2) {
      const m = cycle - 1;
      return {
        primary: lerpHex('#22d3ee', '#34d399', m),
        secondary: lerpHex('#ec4899', '#fbbf24', m),
        tertiary: lerpHex('#a78bfa', '#3b82f6', m),
      };
    }
    const m = cycle - 2;
    return {
      primary: lerpHex('#34d399', '#38bdf8', m),
      secondary: lerpHex('#fbbf24', '#8b5cf6', m),
      tertiary: lerpHex('#3b82f6', '#22d3ee', m),
    };
  }
  const k = clamp((globalT - 8.5) / 1.5);
  return {
    primary: lerpHex('#38bdf8', '#60a5fa', Math.sin(k * Math.PI) * 0.7),
    secondary: lerpHex('#8b5cf6', '#c084fc', 0.4 + 0.4 * Math.cos(globalT * 2.4)),
    tertiary: lerpHex('#22d3ee', '#34d399', 0.25 + 0.25 * Math.sin(globalT * 1.9)),
  };
}

/** Seamless continuous background with deep black gradient, drifting dot-grid, breathing orbs & particles. */
function drawLuxuryBackdrop(ctx, w, h, globalT, focusX = w * 0.5, focusY = h * 0.48, boost = 1.0) {
  const cols = pickAmbientColors(globalT);

  // Deep obsidian vertical base
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#02040a');
  bg.addColorStop(0.5, '#050814');
  bg.addColorStop(1, '#020309');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Continuous breathing & drifting ambient glow orbs (guarantees zero frozen frames!)
  const breathe = 1 + Math.sin(globalT * 2.2) * 0.14;
  const orb1X = focusX + Math.cos(globalT * 0.85) * 190 - 90;
  const orb1Y = focusY + Math.sin(globalT * 0.72) * 150 - 160;
  const orb2X = w - focusX + Math.sin(globalT * 0.95) * 210 + 70;
  const orb2Y = h * 0.56 + Math.cos(globalT * 0.78) * 170;
  const orb3X = w * 0.5 + Math.sin(globalT * 1.25 + 1.2) * 240;
  const orb3Y = h * 0.24 + Math.cos(globalT * 1.05) * 110;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [ox, oy, r, col, alpha] of [
    [orb1X, orb1Y, 560 * breathe, cols.primary, 0.34 * boost],
    [orb2X, orb2Y, 610 * (2 - breathe * 0.86), cols.secondary, 0.30 * boost],
    [orb3X, orb3Y, 440 * (0.94 + 0.1 * Math.sin(globalT * 3.1)), cols.tertiary, 0.18 * boost],
  ]) {
    const g = ctx.createRadialGradient(ox, oy, 12, ox, oy, r);
    g.addColorStop(0, rgbaFromRgb(col, alpha));
    g.addColorStop(0.42, rgbaFromRgb(col, alpha * 0.38));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // Subtle drifting architectural dot-grid illuminated near the center
  const spacing = 54;
  const shiftX = (globalT * 12) % spacing;
  const shiftY = (globalT * 18) % spacing;
  ctx.save();
  for (let gx = -spacing; gx < w + spacing; gx += spacing) {
    for (let gy = -spacing; gy < h + spacing; gy += spacing) {
      const px = gx + shiftX;
      const py = gy + shiftY;
      const d = Math.hypot(px - focusX, py - focusY);
      const prox = clamp(1 - d / 820);
      const twinkle = 0.72 + 0.28 * Math.sin(globalT * 2.1 + gx * 0.02 + gy * 0.015);
      const a = (0.045 + prox * 0.15) * twinkle;
      const rad = 1.2 + prox * 1.15;
      ctx.fillStyle = `rgba(186, 214, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Fine rising ambient glass dust particles
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const bx = seededRnd(51, i * 3) * w;
    const by = seededRnd(51, i * 3 + 1) * h;
    const spd = 22 + seededRnd(51, i * 3 + 2) * 44;
    const px = (bx + Math.sin(globalT * 1.1 + i * 1.3) * 34 + w) % w;
    const py = (by - globalT * spd + h * 12) % h;
    const r = 1.1 + seededRnd(79, i) * 2.4;
    const pulse = 0.35 + 0.65 * Math.sin(globalT * 2.8 + i * 2.1);
    ctx.fillStyle = i % 2 === 0
      ? rgbaFromRgb(cols.primary, 0.38 * pulse)
      : rgbaFromRgb(cols.secondary, 0.34 * pulse);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return cols;
}

/** High-luxury frosted glass panel with specular gradient border, inner tint & sweeping light sheen. */
function drawGlassPanel(ctx, x, y, w, h, r, opts = {}) {
  const {
    accent = '#38bdf8',
    accent2 = '#8b5cf6',
    fillAlpha = 0.10,
    borderAlpha = 0.42,
    sheenProgress = null,
    glowStrength = 0.28,
    extrudeX = 0,
    extrudeY = 0,
  } = opts;

  ctx.save();

  // Deep ambient shadow beneath panel
  ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = extrudeX * 1.4;
  ctx.shadowOffsetY = 22 + Math.abs(extrudeY);
  ctx.fillStyle = 'rgba(4, 7, 16, 0.38)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Optional 3D glass thickness extrusion shell
  if (Math.abs(extrudeX) > 0.4 || Math.abs(extrudeY) > 0.4) {
    ctx.fillStyle = colorWithAlpha(accent, 0.14);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x + extrudeX, y + extrudeY, w, h, r);
    ctx.fill();
    ctx.stroke();
  }

  // Colored outer glow aura
  if (glowStrength > 0.01) {
    const outer = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.18, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.72);
    outer.addColorStop(0, colorWithAlpha(accent, glowStrength * 0.32));
    outer.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = outer;
    ctx.fillRect(x - 140, y - 140, w + 280, h + 280);
  }

  // Clip inner frosted body
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();

  // Dark frosted translucent core gradient
  const fill = ctx.createLinearGradient(x, y, x + w, y + h);
  fill.addColorStop(0, `rgba(255, 255, 255, ${(fillAlpha + 0.045).toFixed(3)})`);
  fill.addColorStop(0.45, `rgba(18, 25, 46, ${(0.56).toFixed(3)})`);
  fill.addColorStop(1, `rgba(10, 14, 28, ${(0.68).toFixed(3)})`);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  // Inner corner color refraction bloom
  const bloom1 = ctx.createRadialGradient(x + w * 0.85, y + h * 0.12, 8, x + w * 0.85, y + h * 0.12, Math.max(w, h) * 0.78);
  bloom1.addColorStop(0, colorWithAlpha(accent, 0.28));
  bloom1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom1;
  ctx.fillRect(x, y, w, h);

  const bloom2 = ctx.createRadialGradient(x + w * 0.15, y + h * 0.90, 8, x + w * 0.15, y + h * 0.90, Math.max(w, h) * 0.65);
  bloom2.addColorStop(0, colorWithAlpha(accent2, 0.20));
  bloom2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom2;
  ctx.fillRect(x, y, w, h);

  // Top specular reflection strip
  const topSheen = ctx.createLinearGradient(0, y, 0, y + h * 0.34);
  topSheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  topSheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topSheen;
  ctx.fillRect(x, y, w, h * 0.34);

  // Animated diagonal glass sheen band
  if (sheenProgress !== null) {
    const sx = lerp(x - w * 0.6, x + w * 1.4, sheenProgress);
    const sheen = ctx.createLinearGradient(sx - 90, y, sx + 90, y + h * 0.55);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.15)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  // Crisp gradient specular border stroke
  const rim = ctx.createLinearGradient(x, y, x + w, y + h);
  rim.addColorStop(0, `rgba(255, 255, 255, ${clamp(borderAlpha + 0.20).toFixed(3)})`);
  rim.addColorStop(0.35, colorWithAlpha(accent, borderAlpha));
  rim.addColorStop(0.75, 'rgba(255, 255, 255, 0.12)');
  rim.addColorStop(1, colorWithAlpha(accent2, borderAlpha * 0.78));
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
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

function drawEyebrowPill(ctx, cx, cy, text, alpha, accent = '#38bdf8') {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.direction = 'rtl';
  ctx.font = `700 26px ${FONT_AR}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + 74;
  const ph = 56;
  drawGlassPanel(ctx, cx - pw * 0.5, cy - ph * 0.5, pw, ph, ph * 0.5, {
    accent,
    accent2: '#8b5cf6',
    fillAlpha: 0.10,
    borderAlpha: 0.45,
    glowStrength: 0.2,
  });
  drawFourPointStar(ctx, cx + pw * 0.5 - 30, cy, 10, 3.5, accent);
  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx - 10, cy + 1);
  ctx.restore();
}

/** Draw rich vector UI micro-widgets inside each of the 4 flying glass cards. */
function drawCardInnerUI(ctx, card, cw, ch, localT, globalT) {
  const halfW = cw * 0.5;
  const halfH = ch * 0.5;
  const topY = -halfH;

  // Accent orb badge top-right (RTL natural corner)
  const badgeX = halfW - 56;
  const badgeY = topY + 58;
  ctx.save();
  ctx.fillStyle = colorWithAlpha(card.accent, 0.22);
  ctx.strokeStyle = colorWithAlpha(card.accent, 0.65);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (card.id === 'colors') {
    drawFourPointStar(ctx, badgeX, badgeY, 13, 4.5, '#e0f2fe');
  } else if (card.id === 'grid') {
    ctx.strokeStyle = '#ede9fe';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(badgeX - 10, badgeY - 10, 8, 8);
    ctx.strokeRect(badgeX + 2, badgeY - 10, 8, 8);
    ctx.strokeRect(badgeX - 10, badgeY + 2, 8, 8);
    ctx.strokeRect(badgeX + 2, badgeY + 2, 8, 8);
  } else if (card.id === 'perf') {
    ctx.strokeStyle = '#d1fae5';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(badgeX - 11, badgeY + 7);
    ctx.lineTo(badgeX - 3, badgeY - 1);
    ctx.lineTo(badgeX + 3, badgeY + 4);
    ctx.lineTo(badgeX + 12, badgeY - 7);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffe4e6';
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.arc(badgeX + k * 9, badgeY + Math.sin(globalT * 6 + k) * 3, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Status dot top-left
  const dotPulse = 0.5 + 0.5 * Math.sin(globalT * 4.5 + (card.finalX > 0 ? 0 : 1.8));
  ctx.save();
  ctx.fillStyle = colorWithAlpha(card.accent, 0.35 + dotPulse * 0.65);
  ctx.beginPath();
  ctx.arc(-halfW + 46, badgeY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.roundRect(-halfW + 64, badgeY - 4, 52, 8, 4);
  ctx.fill();
  ctx.restore();

  // Main Arabic card title + subtitle (RTL aligned to right)
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 44px ${FONT_AR}`;
  ctx.fillText(card.title, halfW - 34, topY + 148);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = `600 24px ${FONT_AR}`;
  ctx.fillText(card.sub, halfW - 34, topY + 198);
  ctx.restore();

  // Unique animated micro-UI visualization at bottom half of each card
  const areaY = topY + 250;
  const areaH = 166;
  const areaX = -halfW + 32;
  const areaW = cw - 64;

  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 20, 0.38)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(areaX, areaY, areaW, areaH, 22);
  ctx.fill();
  ctx.stroke();

  if (card.id === 'colors') {
    const swatches = ['#38bdf8', '#818cf8', '#a855f7', '#22d3ee'];
    const swX0 = areaX + 34;
    const swGap = (areaW - 68) / 3;
    for (let i = 0; i < 4; i++) {
      const bob = Math.sin(globalT * 3.2 + i * 0.9) * 8;
      const sx = swX0 + i * swGap;
      const sy = areaY + 58 + bob;
      ctx.fillStyle = colorWithAlpha(swatches[i], 0.25);
      ctx.beginPath();
      ctx.arc(sx, sy, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = swatches[i];
      ctx.beginPath();
      ctx.arc(sx, sy, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    const barGrad = ctx.createLinearGradient(areaX + 26, 0, areaX + areaW - 26, 0);
    barGrad.addColorStop(0, '#22d3ee');
    barGrad.addColorStop(0.5, '#6366f1');
    barGrad.addColorStop(1, '#c084fc');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(areaX + 26, areaY + 122, (areaW - 52) * clamp(0.45 + 0.55 * EASE_SNAPPY_OUT(clamp(localT / 1.1))), 18, 9);
    ctx.fill();
  } else if (card.id === 'grid') {
    const colsN = 3;
    const pad = 18;
    const gap = 12;
    const bw = (areaW - pad * 2 - gap * (colsN - 1)) / colsN;
    for (let c = 0; c < colsN; c++) {
      const bh = 44 + 44 * (0.5 + 0.5 * Math.sin(globalT * 2.7 + c * 1.4));
      const bx = areaX + pad + c * (bw + gap);
      ctx.fillStyle = colorWithAlpha(c === 1 ? card.accent : card.accent2, c === 1 ? 0.45 : 0.28);
      ctx.strokeStyle = colorWithAlpha(card.accent, 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, areaY + areaH - 22 - bh, bw, bh, 12);
      ctx.fill();
      ctx.stroke();
    }
    // Subtle floating scanline above grid blocks
    const scanY = areaY + 26 + Math.sin(globalT * 2.2) * 8;
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(areaX + 22, scanY);
    ctx.lineTo(areaX + areaW - 22, scanY);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (card.id === 'perf') {
    const prog = lerp(0.28, 0.99, EASE_SNAPPY_OUT(clamp((localT - 0.15) / 1.2)));
    const ringX = areaX + 86;
    const ringY = areaY + areaH * 0.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = card.accent;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ringX, ringY, 46, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2);
    ctx.stroke();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#ecfdf5';
    ctx.font = `800 28px ${FONT_AR}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(prog * 100)}%`, ringX, ringY + 2);

    // Live trend curve beside gauge
    ctx.strokeStyle = card.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const px = areaX + 158 + u * (areaW - 186);
      const py = areaY + 118 - Math.pow(u, 1.35) * 62 + Math.sin(globalT * 4 + i * 0.7) * 5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    // Live equalizer + motion nodes
    const bars = 9;
    const pad = 30;
    const step = (areaW - pad * 2) / (bars - 1);
    for (let i = 0; i < bars; i++) {
      const hFrac = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(globalT * 4.8 + i * 0.75));
      const bh = hFrac * 96;
      const bx = areaX + pad + i * step;
      const g = ctx.createLinearGradient(0, areaY + 132 - bh, 0, areaY + 132);
      g.addColorStop(0, card.accent2);
      g.addColorStop(1, card.accent);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(bx - 8, areaY + 132 - bh, 16, bh, 8);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Shared card state calculator so B3 ending matches B4 frame 0 seamlessly. */
function computeBurstCardState(idx, b3LocalT, w, h) {
  const card = CARDS[idx];
  const launch = stagger(b3LocalT, idx, 0.13, 0.92);
  const sp = spring(Math.max(0, b3LocalT - idx * 0.13), SPRING_PRESETS.bouncy);
  const tArc = clamp(sp, 0, 1.12);
  const cx = w * 0.5;
  const cy = h * 0.49;

  const x = quadBezier(cx, cx + card.arcCtrl.x, cx + card.finalX, tArc);
  const y = quadBezier(cy, cy + card.arcCtrl.y, cy + card.finalY, tArc);
  const floatY = Math.sin((b3LocalT + idx * 0.9) * 2.4) * 14 * clamp(launch * 1.4);
  const floatRot = Math.cos((b3LocalT + idx * 1.1) * 1.8) * 1.1 * clamp(launch * 1.4);
  const scale = lerp(0.18, 1.0, clamp(sp, 0, 1.15));
  const rotDeg = lerp((idx % 2 === 0 ? -24 : 24), card.finalRot, clamp(sp, 0, 1.1)) + floatRot;
  const alpha = clamp(launch * 4.5, 0, 1);
  return { x, y: y + floatY, scale, rotDeg, alpha };
}

function renderCard(ctx, card, state, localT, globalT, alphaOverride = null) {
  const alpha = alphaOverride !== null ? alphaOverride : state.alpha;
  if (alpha <= 0.01) return;
  const cw = 424;
  const ch = 456;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(state.x, state.y);
  ctx.rotate((state.rotDeg * Math.PI) / 180);
  ctx.scale(state.scale, state.scale);

  const sheen = (globalT * 0.45 + (card.finalX > 0 ? 0.15 : 0.65)) % 1.4;
  drawGlassPanel(ctx, -cw * 0.5, -ch * 0.5, cw, ch, 38, {
    accent: card.accent,
    accent2: card.accent2,
    fillAlpha: 0.12,
    borderAlpha: 0.50,
    sheenProgress: sheen,
    glowStrength: 0.40,
    extrudeX: card.finalX > 0 ? -6 : 6,
    extrudeY: 8,
  });
  drawCardInnerUI(ctx, card, cw, ch, localT, globalT);
  ctx.restore();
}

// ============================================================================
// BEAT 1 (0.0 - 2.2s): Deep dark breathing glow + blur-fade headline
// ============================================================================
function renderB1(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;

  const cols = drawLuxuryBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.48, 1.05);

  // Subtle concentric halo rings breathing in background
  ctx.save();
  const rBase = 260 + Math.sin(globalT * 2.2) * 18;
  ctx.strokeStyle = rgbaFromRgb(cols.primary, 0.14);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, rBase, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgbaFromRgb(cols.secondary, 0.10);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, rBase + 85, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Snappy ease-out + subtle blur fade exit near 2.0..2.2s
  const enter = EASE_SNAPPY_OUT(clamp((localT - 0.12) / 0.72));
  const exit = EASE_IN_OUT_SMOOTH(clamp((localT - 1.88) / 0.32));
  const alpha = clamp(enter * 1.15) * (1 - exit * 0.92);
  const blurIn = (1 - enter) * 16;
  const blurOut = exit * 10;
  const blurPx = blurIn + blurOut;
  const riseY = lerp(58, 0, enter) - exit * 34;
  const scAmt = lerp(0.90, 1.0, enter) + localT * 0.015;

  // Minimal frosted eyebrow pill
  drawEyebrowPill(ctx, w * 0.5, h * 0.385 + riseY * 0.5, 'بداية كل ابتكار', alpha * clamp((localT - 0.05) / 0.45), '#38bdf8');

  // Hero headline "كل شيء يبدأ بفكرة واحدة"
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(w * 0.5, h * 0.485 + riseY);
  ctx.scale(scAmt, scAmt);
  if (blurPx > 0.35) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Line 1: crisp luminous white
  ctx.font = `800 84px ${FONT_AR}`;
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('كل شيء يبدأ', 0, -52);

  // Line 2: electric cyan -> white -> violet gradient
  const grad = ctx.createLinearGradient(-280, 56, 280, 56);
  grad.addColorStop(0, '#c084fc');
  grad.addColorStop(0.5, '#f0f9ff');
  grad.addColorStop(1, '#38bdf8');
  ctx.font = `900 94px ${FONT_AR}`;
  ctx.fillStyle = grad;
  ctx.fillText('بفكرة واحدة', 0, 56);

  ctx.filter = 'none';
  ctx.restore();

  // Luminous sweeping underline beneath headline
  const lineP = EASE_SNAPPY_OUT(clamp((localT - 0.65) / 0.95));
  if (lineP > 0.01) {
    ctx.save();
    ctx.globalAlpha = (1 - exit) * 0.95;
    const lw = 380 * lineP;
    const lg = ctx.createLinearGradient(w * 0.5 - lw * 0.5, 0, w * 0.5 + lw * 0.5, 0);
    lg.addColorStop(0, 'rgba(139,92,246,0)');
    lg.addColorStop(0.5, '#38bdf8');
    lg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(w * 0.5 - lw * 0.5, h * 0.585, lw, 4);
    ctx.restore();
  }
}

// ============================================================================
// BEAT 2 (2.2 - 5.5s): Light drop -> Frosted Glass Search + RTL Typing + 3D Tilt + Press Pulse
// ============================================================================
function renderB2(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;

  // Typing progress tracks from right (0) across toward send button on left (1)
  const typeStart = 0.56;
  const typeDur = 1.92;
  const typeP = clamp((localT - typeStart) / typeDur);
  const charCount = Math.min(PROMPT_GRAPHEMES.length, Math.floor(typeP * (PROMPT_GRAPHEMES.length + 0.35)));
  const typedText = PROMPT_GRAPHEMES.slice(0, charCount).join('');

  // Dynamic ambient light follows typed cursor smoothly toward left send button
  const focusX = lerp(w * 0.72, w * 0.28, EASE_IN_OUT_SMOOTH(typeP));
  const focusY = h * 0.49;
  drawLuxuryBackdrop(ctx, w, h, globalT, focusX, focusY, 1.18);

  // Subtle descending light flash beam opening the frosted glass search bar (0.0 -> 0.62s)
  const beamDrop = EASE_SNAPPY_OUT(clamp(localT / 0.34));
  const beamFade = 1 - clamp((localT - 0.30) / 0.38);
  if (beamFade > 0.01) {
    const beamY = lerp(0, h * 0.49, beamDrop);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = beamFade;
    const beamGrad = ctx.createLinearGradient(0, 0, 0, beamY);
    beamGrad.addColorStop(0, 'rgba(56,189,248,0)');
    beamGrad.addColorStop(0.7, 'rgba(129,140,248,0.55)');
    beamGrad.addColorStop(1, 'rgba(224,242,254,0.95)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(w * 0.5 - 6, 0, 12, beamY);

    const halo = ctx.createRadialGradient(w * 0.5, beamY, 6, w * 0.5, beamY, 210);
    halo.addColorStop(0, 'rgba(255,255,255,0.92)');
    halo.addColorStop(0.32, 'rgba(56,189,248,0.55)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(w * 0.5 - 240, beamY - 240, 480, 480);
    ctx.restore();
  }

  // Horizontal flash burst flare when beam impacts center
  const flareK = clamp((localT - 0.24) / 0.45);
  if (flareK > 0 && flareK < 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = (1 - flareK) * 0.9;
    const fw = lerp(80, 980, EASE_SNAPPY_OUT(flareK));
    const fg = ctx.createLinearGradient(w * 0.5 - fw * 0.5, 0, w * 0.5 + fw * 0.5, 0);
    fg.addColorStop(0, 'rgba(56,189,248,0)');
    fg.addColorStop(0.5, 'rgba(224,242,254,0.95)');
    fg.addColorStop(1, 'rgba(139,92,246,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(w * 0.5 - fw * 0.5, h * 0.49 - 5, fw, 10);
    ctx.restore();
  }

  // Glass search box open spring
  const openSp = spring(Math.max(0, localT - 0.22), SPRING_PRESETS.snappy);
  if (openSp <= 0.01) return;

  // Send button press pulse timing (2.68s local = 4.88s global)
  const pressDt = localT - 2.68;
  let btnScale = 1.0;
  let rippleP = 0;
  let shockBurst = 0;
  if (pressDt >= -0.10 && pressDt < 0.06) {
    const k = clamp((pressDt + 0.10) / 0.16);
    btnScale = lerp(1.0, 0.84, EASE_IN_OUT_SMOOTH(k));
  } else if (pressDt >= 0.06) {
    const rb = spring(pressDt - 0.06, SPRING_PRESETS.bouncy);
    btnScale = lerp(0.84, 1.04, clamp(rb, 0, 1.15));
    rippleP = clamp((pressDt - 0.02) / 0.62);
    shockBurst = clamp((pressDt - 0.25) / 0.37);
  }

  // Smooth pseudo-3D camera tilt tracking from right side of prompt to left send button
  const trackEase = EASE_IN_OUT_SMOOTH(typeP);
  const tiltYaw = lerp(0.10, -0.09, trackEase) + Math.sin(globalT * 1.4) * 0.012;
  const tiltPitch = lerp(0.052, -0.026, trackEase);
  const panFollowX = lerp(-26, 34, trackEase);
  const zoomTrack = lerp(0.94, 1.03, EASE_IN_OUT_SMOOTH(clamp((localT - 0.3) / 2.7))) - shockBurst * 0.05;

  // Exit compression right into B3 explosion
  const collapse = clamp((localT - 3.06) / 0.24);
  const boxW = lerp(120, 868, clamp(openSp, 0, 1.08)) * (1 - collapse * 0.42);
  const boxH = lerp(24, 148, clamp(openSp, 0, 1.06)) * (1 - collapse * 0.18);
  const boxAlpha = clamp(openSp * 2.2) * (1 - collapse * 0.85);

  // Subtle floating caption badge above the search bar
  drawEyebrowPill(
    ctx,
    w * 0.5 + panFollowX * 0.35,
    h * 0.365 - tiltPitch * 80,
    'اكتب فكرتك وشاهد التحوّل',
    boxAlpha * clamp((localT - 0.45) / 0.45) * (1 - collapse),
    '#a78bfa'
  );

  // Apply pseudo-3D perspective tilt transform centered on the search bar
  ctx.save();
  ctx.globalAlpha = boxAlpha;
  ctx.translate(w * 0.5 + panFollowX, h * 0.49);
  ctx.scale(zoomTrack, zoomTrack);
  ctx.transform(
    1 - Math.abs(tiltYaw) * 0.18,
    tiltYaw * 0.34,
    tiltPitch * 0.24,
    1 - Math.abs(tiltPitch) * 0.16,
    0,
    0
  );

  const bx = -boxW * 0.5;
  const by = -boxH * 0.5;
  const sheen = (localT * 0.58) % 1.45;

  drawGlassPanel(ctx, bx, by, boxW, boxH, 42, {
    accent: pressDt > 0 ? '#a78bfa' : '#38bdf8',
    accent2: pressDt > 0 ? '#ec4899' : '#8b5cf6',
    fillAlpha: 0.14,
    borderAlpha: 0.56 + (pressDt > 0 && pressDt < 0.3 ? 0.3 : 0),
    sheenProgress: sheen,
    glowStrength: 0.42 + rippleP * 0.35,
    extrudeX: -tiltYaw * 85,
    extrudeY: 11 + tiltPitch * 45,
  });

  // Floating inner UI plane shifted slightly for crisp 3D depth parallax
  if (openSp > 0.65 && collapse < 0.7) {
    const uiAlpha = clamp((openSp - 0.65) / 0.3) * (1 - collapse * 1.4);
    ctx.save();
    ctx.globalAlpha = uiAlpha;
    ctx.translate(tiltYaw * 24, -tiltPitch * 14);

    // Sparkle icon badge on RIGHT side (RTL start)
    const iconX = boxW * 0.5 - 56;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(iconX, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawFourPointStar(ctx, iconX, 0, 13, 4.5, '#e0f2fe');

    // Typed Arabic text (unbroken string for spotless HarfBuzz shaping!)
    const textRightX = boxW * 0.5 - 104;
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = `700 38px ${FONT_AR}`;
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(typedText, textRightX, 2);

    // Soft glowing typing caret on the LEFT end of typed Arabic text
    const typedW = ctx.measureText(typedText).width;
    const caretX = textRightX - typedW - 10;
    const blinkOn = typeP < 1 ? true : Math.sin(globalT * 10) > -0.15;
    if (blinkOn && localT >= typeStart - 0.12 && pressDt < 0.18) {
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(caretX - 2.5, -26, 5, 52, 3);
      ctx.fill();
      ctx.restore();
    }

    // Circular Send button on LEFT side of RTL search bar
    const btnX = -boxW * 0.5 + 68;
    ctx.save();
    ctx.translate(btnX, 0);
    ctx.scale(btnScale, btnScale);

    // Button press shockwave ripples
    if (rippleP > 0 && rippleP < 1) {
      ctx.save();
      for (const off of [0, 0.22]) {
        const rp = clamp((rippleP - off) / 0.78);
        if (rp <= 0) continue;
        ctx.strokeStyle = `rgba(125, 211, 252, ${((1 - rp) * 0.85).toFixed(3)})`;
        ctx.lineWidth = lerp(6, 1.5, rp);
        ctx.beginPath();
        ctx.arc(0, 0, lerp(44, 210, EASE_SNAPPY_OUT(rp)), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const hoverGlow = typeP > 0.88 ? 0.5 + 0.5 * Math.sin(globalT * 8) : 0.22;
    const bGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
    bGlow.addColorStop(0, `rgba(56, 189, 248, ${(0.35 + hoverGlow * 0.35).toFixed(3)})`);
    bGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();

    const btnGrad = ctx.createLinearGradient(-44, -44, 44, 44);
    btnGrad.addColorStop(0, pressDt > 0 ? '#ec4899' : '#38bdf8');
    btnGrad.addColorStop(1, '#7c3aed');
    ctx.fillStyle = btnGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crisp RTL left-pointing arrow icon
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

    ctx.restore();
  }
  ctx.restore();

  // Gentle expanding energy halo leading into B3 burst
  if (shockBurst > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rg = ctx.createRadialGradient(w * 0.5, h * 0.49, 10, w * 0.5, h * 0.49, lerp(120, 680, shockBurst));
    rg.addColorStop(0, `rgba(224,242,254,${(shockBurst * 0.72).toFixed(3)})`);
    rg.addColorStop(0.45, `rgba(139,92,246,${(shockBurst * 0.36).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ============================================================================
// BEAT 3 (5.5 - 8.5s): 4 colorful glass cards burst on curved arcs + spring stagger
// ============================================================================
function renderB3(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;

  const cols = drawLuxuryBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.49, 1.24);

  // Opening radial burst shockwave ring synced to card explosion
  if (localT < 0.75) {
    const k = clamp(localT / 0.75);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = rgbaFromRgb(cols.primary, (1 - k) * 0.8);
    ctx.lineWidth = lerp(14, 2, k);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.49, lerp(60, 740, EASE_SNAPPY_OUT(k)), 0, Math.PI * 2);
    ctx.stroke();

    const flash = ctx.createRadialGradient(w * 0.5, h * 0.49, 8, w * 0.5, h * 0.49, lerp(300, 780, k));
    flash.addColorStop(0, `rgba(255,255,255,${((1 - k) * 0.55).toFixed(3)})`);
    flash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flash;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Dynamic camera tracking (zoom pull-out + subtle Dutch roll settling gracefully)
  const camSettle = EASE_SNAPPY_OUT(clamp(localT / 1.4));
  const camZoom = lerp(1.10, 0.99, camSettle) + Math.sin(localT * 1.6) * 0.014;
  const camRoll = Math.sin(localT * 1.15) * 0.018 * (1 - camSettle * 0.5);
  const camPanY = Math.cos(localT * 1.3) * 14;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5 + camPanY);
  ctx.rotate(camRoll);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Subtle glowing curved constellation tether arcs connecting center to each card
  ctx.save();
  for (let i = 0; i < CARDS.length; i++) {
    const st = computeBurstCardState(i, localT, w, h);
    ctx.strokeStyle = colorWithAlpha(CARDS[i].accent, 0.22 * st.alpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.49);
    ctx.quadraticCurveTo(w * 0.5 + CARDS[i].arcCtrl.x * 0.42, h * 0.49 + CARDS[i].arcCtrl.y * 0.42, st.x, st.y);
    ctx.stroke();
  }
  ctx.restore();

  // Render the 4 colorful frosted glass UI cards
  for (let i = 0; i < CARDS.length; i++) {
    const st = computeBurstCardState(i, localT, w, h);
    renderCard(ctx, CARDS[i], st, localT, globalT);
  }
  ctx.restore();

  // Minimal floating glass header pill
  drawEyebrowPill(ctx, w * 0.5, 198, '4 مكونات متكاملة', clamp((localT - 0.35) / 0.55), '#22d3ee');
}

// ============================================================================
// BEAT 4 (8.5 - 10.0s): Cards converge seamlessly into glowing finale "صُنع بدقة عالية"
// ============================================================================
function renderB4(sc) {
  const { ctx, w, h, globalT, beatState } = sc;
  const { localT } = beatState;

  const cols = drawLuxuryBackdrop(ctx, w, h, globalT, w * 0.5, h * 0.49, 1.32);

  const converge = EASE_IN_OUT_SMOOTH(clamp(localT / 0.56));
  const cx = w * 0.5;
  const cy = h * 0.49;

  // Continue seamlessly from exact B3 end state (b3LocalT = 3.0)
  for (let i = 0; i < CARDS.length; i++) {
    const startSt = computeBurstCardState(i, 3.0, w, h);
    const curSt = {
      x: lerp(startSt.x, cx, converge),
      y: lerp(startSt.y, cy, converge),
      scale: lerp(startSt.scale, 0.32, converge),
      rotDeg: lerp(startSt.rotDeg, 0, converge),
      alpha: 1 - clamp((localT - 0.36) / 0.24),
    };
    renderCard(ctx, CARDS[i], curSt, 3.0 + localT, globalT, curSt.alpha);
  }

  // Dual luminous orbiting halo rings behind finale card
  const ringReveal = EASE_SNAPPY_OUT(clamp((localT - 0.24) / 0.65));
  if (ringReveal > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 1 + Math.sin(globalT * 3.1) * 0.04;
    ctx.translate(cx, cy);
    ctx.rotate(globalT * 0.42);
    ctx.strokeStyle = rgbaFromRgb(cols.primary, 0.34 * ringReveal);
    ctx.lineWidth = 3;
    ctx.setLineDash([120, 60]);
    ctx.beginPath();
    ctx.arc(0, 0, 385 * ringReveal * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-globalT * 0.78);
    ctx.strokeStyle = rgbaFromRgb(cols.secondary, 0.28 * ringReveal);
    ctx.lineWidth = 2;
    ctx.setLineDash([80, 90]);
    ctx.beginPath();
    ctx.arc(0, 0, 445 * ringReveal, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Final glowing frosted-glass hero screen
  const heroSp = spring(Math.max(0, localT - 0.26), SPRING_PRESETS.snappy);
  if (heroSp > 0.01) {
    const hw = 890;
    const hh = 520;
    const breatheScale = 1 + Math.sin((localT - 0.5) * 2.5) * 0.014;
    ctx.save();
    ctx.globalAlpha = clamp(heroSp * 1.4);
    ctx.translate(cx, cy);
    ctx.scale(lerp(0.66, 1.0, clamp(heroSp, 0, 1.06)) * breatheScale, lerp(0.66, 1.0, clamp(heroSp, 0, 1.06)) * breatheScale);

    const sheen = clamp((localT - 0.32) / 1.05);
    drawGlassPanel(ctx, -hw * 0.5, -hh * 0.5, hw, hh, 56, {
      accent: '#38bdf8',
      accent2: '#a855f7',
      fillAlpha: 0.14,
      borderAlpha: 0.62,
      sheenProgress: sheen,
      glowStrength: 0.55,
      extrudeX: 0,
      extrudeY: 14,
    });

    // Floating 4-color mini dot strip echoing the 4 merged cards
    const dotColors = ['#22d3ee', '#a78bfa', '#34d399', '#fb7185'];
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 34;
      const dy = -142 + Math.sin(globalT * 3.8 + i * 0.8) * 4;
      ctx.fillStyle = dotColors[i];
      ctx.beginPath();
      ctx.arc(dx, dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main finale Arabic phrase "صُنع بدقة عالية"
    const textP = EASE_SNAPPY_OUT(clamp((localT - 0.36) / 0.58));
    const blurAmt = (1 - textP) * 14;
    ctx.save();
    ctx.globalAlpha = clamp(textP * 1.15);
    if (blurAmt > 0.35) ctx.filter = `blur(${blurAmt.toFixed(1)}px)`;
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const tGrad = ctx.createLinearGradient(-340, -18, 340, 22);
    tGrad.addColorStop(0, '#c084fc');
    tGrad.addColorStop(0.5, '#ffffff');
    tGrad.addColorStop(1, '#38bdf8');
    ctx.font = `900 92px ${FONT_AR}`;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
    ctx.shadowBlur = 32;
    ctx.fillStyle = tGrad;
    ctx.fillText('صُنع بدقة عالية', 0, -4 + lerp(28, 0, textP));
    ctx.shadowColor = 'transparent';
    ctx.filter = 'none';

    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.font = `600 30px ${FONT_AR}`;
    ctx.fillText('تصميم واجهات مستقبلية · 60fps', 0, 102 + lerp(18, 0, textP));
    ctx.restore();

    // Accent sweeping bar below finale text
    const barW = 280 * textP;
    const bg = ctx.createLinearGradient(-barW * 0.5, 0, barW * 0.5, 0);
    bg.addColorStop(0, 'rgba(168,85,247,0)');
    bg.addColorStop(0.5, '#38bdf8');
    bg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(-barW * 0.5, 162, barW, 4);

    ctx.restore();
  }
}

export function renderBeat(sc) {
  const { ctx, w, h, beatState } = sc;
  const id = beatState.beat.id;
  if (id === 'B1') renderB1(sc);
  else if (id === 'B2') renderB2(sc);
  else if (id === 'B3') renderB3(sc);
  else renderB4(sc);
  drawVignette(ctx, w, h, 0.36);
}
