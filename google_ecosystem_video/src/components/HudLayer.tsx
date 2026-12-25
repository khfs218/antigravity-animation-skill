import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';
import { BrandRingIcon } from './Icons';

interface HudLayerProps {
  chapters: ChapterTiming[];
  durationInFrames: number;
}

export const HudLayer: React.FC<HudLayerProps> = ({ chapters, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Determine current chapter
  let currentChapter = chapters[0];
  for (const ch of chapters) {
    if (frame >= ch.startFrame) {
      currentChapter = ch;
    }
  }

  const chapterLocal = Math.max(0, frame - currentChapter.startFrame);
  const pillSpring = spring({
    frame: chapterLocal,
    fps,
    config: THEME.springs.snappy,
  });

  const hudEnter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Split hudLabel into Latin code prefix + Arabic text for razor-sharp bidi alignment
  const firstSpace = currentChapter.hudLabel.indexOf(' ');
  const codePrefix = firstSpace >= 0 ? currentChapter.hudLabel.slice(0, firstSpace) : currentChapter.hudLabel;
  const arabicLabel = firstSpace >= 0 ? currentChapter.hudLabel.slice(firstSpace + 1) : '';

  // Progress bar 0..100%
  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 70 }}>
      {/* Top-Left Brand Pill */}
      <div
        style={{
          position: 'absolute',
          top: THEME.safe.hudTop,
          left: THEME.safe.hudSide,
          opacity: hudEnter,
          transform: `translateY(${(1 - hudEnter) * -14}px) scale(${0.96 + 0.04 * hudEnter})`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 20px 10px 14px',
          borderRadius: 999,
          backgroundColor: 'rgba(10, 12, 16, 0.92)',
          border: `1.5px solid ${THEME.goldBorder}`,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.65)',
        }}
      >
        <BrandRingIcon size={30} color={THEME.gold} />
        <span
          style={{
            fontFamily: FONT_LATIN,
            fontWeight: 700,
            fontSize: 22,
            color: THEME.textPrimary,
            letterSpacing: '0.02em',
          }}
        >
          Khaled Tech
        </span>
      </div>

      {/* Top-Right Dynamic Chapter Indicator */}
      <div
        style={{
          position: 'absolute',
          top: THEME.safe.hudTop,
          right: THEME.safe.hudSide,
          opacity: hudEnter,
          transform: `translateY(${(1 - pillSpring) * -12}px) scale(${0.94 + 0.06 * pillSpring})`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: 'rgba(10, 12, 16, 0.92)',
          border: `1.5px solid ${THEME.goldBorder}`,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.65)',
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: THEME.gold,
            boxShadow: `0 0 12px ${THEME.goldGlow}`,
            flexShrink: 0,
          }}
        />
        <span
          dir="rtl"
          style={{
            fontFamily: FONT_ARABIC,
            fontWeight: 800,
            fontSize: 22,
            color: THEME.textPrimary,
            unicodeBidi: 'plaintext',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>{arabicLabel}</span>
          <span
            dir="ltr"
            style={{
              fontFamily: FONT_LATIN,
              fontWeight: 800,
              fontSize: 19,
              color: THEME.gold,
              letterSpacing: '0.04em',
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: THEME.goldSoft,
            }}
          >
            {codePrefix}
          </span>
        </span>
      </div>

      {/* Bottom Progress Track */}
      <div
        style={{
          position: 'absolute',
          bottom: THEME.safe.progressBottom,
          left: THEME.safe.hudSide,
          right: THEME.safe.hudSide,
          height: 4,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          overflow: 'visible',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: `${progressPct}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, rgba(245,184,0,0.65), ${THEME.gold})`,
            boxShadow: `0 0 14px ${THEME.goldGlow}`,
          }}
        >
          {/* Glowing dot at the leading edge */}
          <div
            style={{
              position: 'absolute',
              right: -6,
              top: '50%',
              width: 12,
              height: 12,
              marginTop: -6,
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: `2.5px solid ${THEME.gold}`,
              boxShadow: `0 0 16px ${THEME.gold}, 0 0 6px #FFFFFF`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
