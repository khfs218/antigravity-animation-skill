import React from 'react';
import { AbsoluteFill, Loop, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

interface EditorialStageProps {
  brollFile?: string;
  brollOpacity?: number;
  brollBlendMode?: React.CSSProperties['mixBlendMode'];
  tint?: 'gold' | 'crimson' | 'neutral';
  spotlightX?: number;
  spotlightY?: number;
  radarOpacity?: number;
  children: React.ReactNode;
}

/**
 * 5-Layer Dark Gold Editorial Stage:
 *  Layer 1: Obsidian bg + engineering grid + slow gold radar ring + optional B-roll
 *  Layer 2 & 3: Children (2.5D hero cards + RTL typography)
 *  Layer 4: Moving radial spotlight
 *  Layer 5: Global Film Grain + Vignette (mounted at composition root for unity)
 */
export const EditorialStage: React.FC<EditorialStageProps> = ({
  brollFile,
  brollOpacity = 0.18,
  brollBlendMode = 'normal',
  tint = 'gold',
  spotlightX = 50,
  spotlightY = 44,
  radarOpacity = 0.45,
  children,
}) => {
  const frame = useCurrentFrame();
  const rotation = frame * 0.14;
  const counterRotation = -frame * 0.09;

  const spotColor =
    tint === 'crimson'
      ? 'rgba(239, 68, 68, 0.18)'
      : tint === 'neutral'
      ? 'rgba(245, 184, 0, 0.07)'
      : 'rgba(245, 184, 0, 0.14)';

  const ringStroke = tint === 'crimson' ? THEME.crimson : THEME.gold;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: 'hidden' }}>
      {/* Layer 1A: Optional muted looping B-roll video */}
      {brollFile ? (
        <AbsoluteFill
          style={{
            opacity: brollOpacity,
            mixBlendMode: brollBlendMode,
            transform: 'scale(1.04)',
          }}
        >
          <Loop durationInFrames={118}>
            <OffthreadVideo
              src={staticFile(`assets/${brollFile}`)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter:
                  tint === 'crimson'
                    ? 'saturate(0.55) contrast(1.18) brightness(0.78)'
                    : 'saturate(0.95) contrast(1.12) brightness(0.85)',
              }}
            />
          </Loop>
        </AbsoluteFill>
      ) : null}

      {/* Dark editorial tint veil over B-roll */}
      {brollFile ? (
        <AbsoluteFill
          style={{
            background:
              tint === 'crimson'
                ? 'radial-gradient(circle at 50% 42%, rgba(239,68,68,0.14) 0%, rgba(8,9,11,0.72) 60%, rgba(8,9,11,0.92) 100%)'
                : 'radial-gradient(circle at 50% 44%, rgba(245,184,0,0.08) 0%, rgba(8,9,11,0.68) 62%, rgba(8,9,11,0.92) 100%)',
          }}
        />
      ) : null}

      {/* Layer 1B: Precision architectural grid with fast radial vignette fade (no maskImage readback) */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${THEME.gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${THEME.gridLine} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          opacity: 0.95,
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 85% 75% at 50% 46%, transparent 35%, rgba(8,9,11,0.94) 100%)',
        }}
      />

      {/* Layer 1C: Slow-rotating golden radar ring */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 820,
          height: 820,
          marginLeft: -410,
          marginTop: -410,
          opacity: radarOpacity,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="820"
          height="820"
          viewBox="0 0 820 820"
          fill="none"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <circle
            cx="410"
            cy="410"
            r="390"
            stroke={ringStroke}
            strokeOpacity="0.16"
            strokeWidth="1.2"
            strokeDasharray="6 14"
          />
          <circle
            cx="410"
            cy="410"
            r="305"
            stroke={ringStroke}
            strokeOpacity="0.11"
            strokeWidth="1"
          />
          <path
            d="M410 12V36M410 784V808M12 410H36M784 410H808"
            stroke={ringStroke}
            strokeOpacity="0.32"
            strokeWidth="1.6"
          />
        </svg>
        <svg
          width="820"
          height="820"
          viewBox="0 0 820 820"
          fill="none"
          style={{
            position: 'absolute',
            inset: 0,
            transform: `rotate(${counterRotation}deg)`,
          }}
        >
          <circle
            cx="410"
            cy="410"
            r="225"
            stroke={THEME.textPrimary}
            strokeOpacity="0.06"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          <path
            d="M 410 105 A 305 305 0 0 1 680 270"
            stroke={ringStroke}
            strokeOpacity="0.30"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Layer 2 & 3: Scene Content (strict safe zone: top 210px to bottom 380px) */}
      <AbsoluteFill
        style={{
          paddingTop: THEME.safe.contentTop,
          paddingBottom: THEME.safe.contentBottom,
          paddingLeft: 56,
          paddingRight: 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Layer 4: Radial Spotlight following focus */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(circle 540px at ${spotlightX}% ${spotlightY}%, ${spotColor} 0%, transparent 72%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Layer 5: Global Film Grain + Soft Dark Vignette over everything.
 */
export const CinemaFinishOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  // Deterministic micro grain shift every 2 frames (zero SVG filter CPU cost)
  const step = Math.floor(frame / 2);
  const ox = (step * 73) % 256;
  const oy = (step * 137) % 256;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90 }}>
      {/* Soft edge vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 80% 72% at 50% 48%, transparent 52%, rgba(0, 0, 0, 0.58) 100%)',
        }}
      />
      {/* Ultra-light pre-rendered film grain tile (normal blend = fast!) */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('assets/film_grain.png')})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px 256px',
          backgroundPosition: `${ox}px ${oy}px`,
          opacity: 0.032,
        }}
      />
    </AbsoluteFill>
  );
};
