import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

interface Card3DProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  accent?: 'gold' | 'crimson' | 'neutral';
  active?: boolean;
  rotateX?: number;
  rotateY?: number;
  breatheAmp?: number;
  breathePhase?: number;
}

export const Card3D: React.FC<Card3DProps> = ({
  children,
  style,
  accent = 'gold',
  active = false,
  rotateX = 2.5,
  rotateY = -3,
  breatheAmp = 5,
  breathePhase = 0,
}) => {
  const frame = useCurrentFrame();
  const idleY = Math.sin((frame + breathePhase) / 22) * breatheAmp;

  const borderColor = active
    ? accent === 'crimson'
      ? THEME.crimsonBorder
      : THEME.goldBorder
    : THEME.hairline;

  const boxShadow = active
    ? accent === 'crimson'
      ? THEME.shadowCrimson
      : THEME.shadowGold
    : THEME.shadowDeep;

  return (
    <div
      style={{
        perspective: '1200px',
        transform: `translateY(${idleY}px)`,
      }}
    >
      <div
        style={{
          background: active
            ? accent === 'crimson'
              ? 'linear-gradient(155deg, rgba(32, 16, 18, 0.94) 0%, rgba(17, 13, 16, 0.94) 100%)'
              : 'linear-gradient(155deg, rgba(28, 25, 18, 0.94) 0%, rgba(15, 17, 22, 0.94) 100%)'
            : 'linear-gradient(155deg, rgba(23, 26, 33, 0.92) 0%, rgba(14, 16, 21, 0.94) 100%)',
          border: `1.5px solid ${borderColor}`,
          borderRadius: 24,
          boxShadow,
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: 'preserve-3d',
          position: 'relative',
          overflow: 'hidden',
          ...style,
        }}
      >
        {/* Subtle top specular glass hairline */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 24,
            right: 24,
            height: 1,
            background: active
              ? accent === 'crimson'
                ? 'linear-gradient(90deg, transparent, rgba(239,68,68,0.65), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(245,184,0,0.75), transparent)'
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
            pointerEvents: 'none',
          }}
        />
        {children}
      </div>
    </div>
  );
};

export const EditorialBadge: React.FC<{
  label: string;
  icon?: React.ReactNode;
  accent?: 'gold' | 'crimson';
  style?: React.CSSProperties;
}> = ({ label, icon, accent = 'gold', style }) => (
  <div
    dir="rtl"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 18px',
      borderRadius: 999,
      backgroundColor: accent === 'crimson' ? THEME.crimsonSoft : THEME.goldSoft,
      border: `1px solid ${accent === 'crimson' ? THEME.crimsonBorder : THEME.goldBorder}`,
      color: accent === 'crimson' ? '#FCA5A5' : THEME.goldBright,
      fontSize: 22,
      fontWeight: 800,
      unicodeBidi: 'plaintext',
      ...style,
    }}
  >
    {icon}
    <span>{label}</span>
  </div>
);

/** Helper for non-linear entrance combining opacity + translateY + scale */
export function useEnterExit(
  frame: number,
  enterStart: number,
  exitStart?: number,
  enterFrames = 18,
  exitFrames = 10,
  dist = 28
) {
  const enterT = interpolate(frame, [enterStart, enterStart + enterFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const exitT =
    exitStart !== undefined
      ? interpolate(frame, [exitStart, exitStart + exitFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.4, 0, 1, 1),
        })
      : 0;

  return {
    opacity: enterT * (1 - exitT),
    translateY: (1 - enterT) * dist - exitT * 18,
    scale: 0.92 + 0.08 * enterT - 0.04 * exitT,
    progress: enterT,
  };
}
