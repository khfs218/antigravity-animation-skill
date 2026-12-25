import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { CaptionsData } from '../types';

interface CaptionsLayerProps {
  captions: CaptionsData;
}

const LATIN_RE = /^[A-Za-z0-9$%+./_-]+$/;

export const CaptionsLayer: React.FC<CaptionsLayerProps> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;

  // Find active chunk (allow brief 90ms bridge before next chunk disappears so pill never flickers awkwardly)
  let activeChunk = captions.chunks.find(
    (c) => nowMs >= c.startMs - 40 && nowMs <= c.endMs + 95
  );

  // During tiny inter-sentence pause, keep fading out cleanly
  if (!activeChunk) {
    return null;
  }

  const chunkLocalFrames = Math.max(0, ((nowMs - activeChunk.startMs) / 1000) * fps);
  const pop = spring({
    frame: chunkLocalFrames,
    fps,
    config: THEME.springs.pop,
  });

  const fadeOut = interpolate(
    nowMs,
    [activeChunk.endMs - 30, activeChunk.endMs + 95],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const pillOpacity = Math.min(1, pop * 1.4) * fadeOut;
  const pillScale = 0.90 + 0.10 * pop;
  const pillY = (1 - pop) * 18;

  // Identify currently spoken word index
  let activeWordIdx = activeChunk.words.findIndex(
    (w) => nowMs >= w.startMs && nowMs < w.endMs
  );
  if (activeWordIdx === -1) {
    if (nowMs >= activeChunk.endMs) {
      activeWordIdx = activeChunk.words.length - 1;
    } else {
      activeWordIdx = 0;
    }
  }

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      <div
        style={{
          position: 'absolute',
          bottom: THEME.safe.captionBottom,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          dir="rtl"
          style={{
            maxWidth: '88%',
            backgroundColor: 'rgba(10, 12, 16, 0.92)',
            border: `1.5px solid ${THEME.goldBorder}`,
            borderRadius: 20,
            padding: '16px 28px',
            boxShadow: THEME.shadowCard,
            opacity: pillOpacity,
            transform: `translateY(${pillY}px) scale(${pillScale})`,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: 14,
            rowGap: 6,
            textAlign: 'center',
            unicodeBidi: 'plaintext',
          }}
        >
          {activeChunk.words.map((item, idx) => {
            const isActive = idx === activeWordIdx;
            const isLatin = LATIN_RE.test(item.word.replace(/[،؛:.!؟…]/g, ''));

            const wordFrames = Math.max(0, ((nowMs - item.startMs) / 1000) * fps);
            const wordPop = isActive
              ? spring({
                  frame: wordFrames,
                  fps,
                  config: { damping: 14, stiffness: 320, mass: 0.5 },
                })
              : 0;

            const scale = isActive ? 1 + 0.09 * wordPop : 1;
            const translateY = isActive ? -3 * wordPop : 0;

            return (
              <span
                key={`${activeChunk!.sentenceId}-${idx}`}
                dir={isLatin ? 'ltr' : 'rtl'}
                style={{
                  display: 'inline-block',
                  fontFamily: isLatin ? FONT_LATIN : FONT_ARABIC,
                  fontWeight: 900,
                  fontSize: isLatin ? 43 : 46,
                  lineHeight: 1.45,
                  color: isActive ? THEME.gold : THEME.textPrimary,
                  textShadow: isActive ? `0 0 22px rgba(245, 184, 0, 0.65)` : 'none',
                  transform: `translateY(${translateY}px) scale(${scale})`,
                  transformOrigin: 'center bottom',
                  unicodeBidi: 'plaintext',
                }}
              >
                {item.word}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
