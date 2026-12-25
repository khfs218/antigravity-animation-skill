import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import {
  BookmarkIcon,
  ShareIcon,
  StarSparkIcon,
  UserPlusIcon,
} from '../components/Icons';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

export const SceneCH05: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const totalLocal = chapter.visualEndFrame - chapter.startFrame;
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 160);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 260);

  // Closing halo outro (~last 6s, starting cleanly at s3)
  const outroStart = Math.max(s3 - 6, totalLocal - 210);

  // Phase 1: Animated Golden Triangle connecting the 3 Google Ecosystem tools
  const triDraw = interpolate(frame, [s1, s1 + 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const triCollapse = interpolate(frame, [s2 - 12, s2 + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.55, 0, 0.85, 0.4),
  });
  const triOpacity = (1 - triCollapse) * interpolate(frame, [s1, s1 + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const triScale = 1 - triCollapse * 0.72;

  // Phase 2: Giant $0 Climax inside glowing golden ring
  const zeroPop = spring({
    frame: Math.max(0, frame - (s2 + 2)),
    fps,
    config: THEME.springs.pop,
  });
  const zeroExit = useEnterExit(frame, s2 + 2, outroStart - 8, 16, 12, 24);
  const flashOpacity = interpolate(frame, [s2 - 4, s2 + 4, s2 + 18], [0, 0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 3: Khaled Tech Logo Halo + 3 CTA Action Cards
  const outroEnter = useEnterExit(frame, outroStart, undefined, 22, 10, 32);
  const ctaCards = [
    { label: 'احفظ الفيديو للتطبيق', icon: <BookmarkIcon size={28} color={THEME.gold} /> },
    { label: 'أرسله لصديقك', icon: <ShareIcon size={28} color={THEME.gold} /> },
    { label: 'تابعني للقادم', icon: <UserPlusIcon size={28} color={THEME.gold} /> },
  ];

  // Triangle coordinates (in 860x640 SVG space)
  const pTop = { x: 430, y: 118 };
  const pLeft = { x: 120, y: 540 };
  const pRight = { x: 740, y: 540 };
  const pathLength = 1750;

  return (
    <EditorialStage
      brollFile="broll_gold_bokeh.mp4"
      brollOpacity={0.24}
      tint="gold"
      spotlightX={50}
      spotlightY={45}
      radarOpacity={0.58}
    >
      {/* Golden Climax Flash */}
      {flashOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 45%, rgba(255,210,77,0.58), rgba(245,184,0,0.14) 45%, transparent 72%)',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* PHASE 1: Golden Ecosystem Triangle */}
      {triOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            width: 860,
            height: 700,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: triOpacity,
            transform: `scale(${triScale}) translateY(${Math.sin(frame / 22) * 4}px)`,
          }}
        >
          <svg
            width="860"
            height="640"
            viewBox="0 0 860 640"
            style={{ position: 'absolute', inset: 0 }}
          >
            <path
              d={`M ${pTop.x} ${pTop.y} L ${pRight.x} ${pRight.y} L ${pLeft.x} ${pLeft.y} Z`}
              fill="rgba(245, 184, 0, 0.05)"
              stroke={THEME.gold}
              strokeWidth="4"
              strokeLinejoin="round"
              strokeDasharray={pathLength}
              strokeDashoffset={pathLength * (1 - triDraw)}
              style={{ filter: `drop-shadow(0 0 18px ${THEME.goldGlow})` }}
            />
          </svg>

          {/* Center Emblem */}
          <div
            style={{
              position: 'absolute',
              top: 358,
              width: 110,
              height: 110,
              borderRadius: 999,
              backgroundColor: 'rgba(245,184,0,0.12)',
              border: `1.5px solid ${THEME.goldBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 36px rgba(245,184,0,0.28)`,
              opacity: triDraw,
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 32,
                color: THEME.goldBright,
              }}
            >
              100%
            </span>
          </div>

          {/* Top Node: Gemini (positioned cleanly above apex with zero stroke overlap) */}
          <div
            style={{
              position: 'absolute',
              top: -32,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              opacity: spring({ frame: Math.max(0, frame - s1), fps, config: THEME.springs.snappy }),
              transform: `scale(${0.86 + 0.14 * spring({ frame: Math.max(0, frame - s1), fps, config: THEME.springs.snappy })})`,
            }}
          >
            <div
              style={{
                padding: '16px 26px',
                borderRadius: 22,
                backgroundColor: 'rgba(17,19,24,0.95)',
                border: `1.5px solid ${THEME.gold}`,
                boxShadow: THEME.shadowGold,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Img src={staticFile('assets/gemini_logo.png')} style={{ width: 42, height: 42, objectFit: 'contain' }} />
              <span dir="ltr" style={{ fontFamily: FONT_LATIN, fontWeight: 900, fontSize: 30, color: THEME.textPrimary }}>
                Gemini
              </span>
            </div>
            <span style={{ fontFamily: FONT_ARABIC, fontWeight: 700, fontSize: 22, color: THEME.goldBright }}>
              العقل والسكريبت والمراجعة
            </span>
          </div>

          {/* Bottom-Right Node: Google AI Studio */}
          <div
            style={{
              position: 'absolute',
              top: 495,
              right: -10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              opacity: spring({ frame: Math.max(0, frame - (s1 + 18)), fps, config: THEME.springs.snappy }),
            }}
          >
            <div
              style={{
                padding: '16px 22px',
                borderRadius: 22,
                backgroundColor: 'rgba(17,19,24,0.95)',
                border: `1.5px solid ${THEME.gold}`,
                boxShadow: THEME.shadowGold,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <StarSparkIcon size={26} color={THEME.gold} />
              <span dir="ltr" style={{ fontFamily: FONT_LATIN, fontWeight: 900, fontSize: 26, color: THEME.textPrimary }}>
                Google AI Studio
              </span>
            </div>
            <span style={{ fontFamily: FONT_ARABIC, fontWeight: 700, fontSize: 22, color: THEME.goldBright }}>
              هندسة الصوت
            </span>
          </div>

          {/* Bottom-Left Node: Google Antigravity */}
          <div
            style={{
              position: 'absolute',
              top: 495,
              left: -10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              opacity: spring({ frame: Math.max(0, frame - (s1 + 36)), fps, config: THEME.springs.snappy }),
            }}
          >
            <div
              style={{
                padding: '16px 22px',
                borderRadius: 22,
                backgroundColor: 'rgba(17,19,24,0.95)',
                border: `1.5px solid ${THEME.gold}`,
                boxShadow: THEME.shadowGold,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Img src={staticFile('assets/antigravity_logo.png')} style={{ width: 36, height: 36, objectFit: 'contain' }} />
              <span dir="ltr" style={{ fontFamily: FONT_LATIN, fontWeight: 900, fontSize: 25, color: THEME.textPrimary }}>
                Google Antigravity
              </span>
            </div>
            <span style={{ fontFamily: FONT_ARABIC, fontWeight: 700, fontSize: 22, color: THEME.goldBright }}>
              الموشن والرندر السحابي
            </span>
          </div>
        </div>
      ) : null}

      {/* PHASE 2: Giant $0 Climax */}
      {frame >= s2 - 2 && zeroExit.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 34,
            opacity: zeroExit.opacity,
            transform: `translateY(${zeroExit.translateY + Math.sin(frame / 20) * 5}px) scale(${0.75 + 0.25 * zeroPop})`,
          }}
        >
          <div
            style={{
              width: 390,
              height: 390,
              borderRadius: 999,
              background: 'radial-gradient(circle, rgba(245,184,0,0.22) 0%, rgba(17,19,24,0.88) 68%)',
              border: `4px solid ${THEME.gold}`,
              boxShadow: `0 0 90px rgba(245,184,0,0.45), inset 0 0 42px rgba(245,184,0,0.20)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 196,
                lineHeight: 1,
                color: THEME.goldBright,
                textShadow: `0 0 48px ${THEME.goldGlow}`,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              $0
            </span>
          </div>

          <div
            dir="rtl"
            style={{
              fontFamily: FONT_ARABIC,
              fontWeight: 900,
              fontSize: 48,
              color: THEME.textPrimary,
              textAlign: 'center',
              textShadow: '0 8px 28px rgba(0,0,0,0.85)',
            }}
          >
            من الفكرة للنشر… من هاتفك فقط
          </div>
        </div>
      ) : null}

      {/* PHASE 3: Khaled Tech Halo Outro + 3 Interactive CTA Cards */}
      {outroEnter.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            width: 880,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 36,
            opacity: outroEnter.opacity,
            transform: `translateY(${outroEnter.translateY}px) scale(${outroEnter.scale})`,
          }}
        >
          {/* Glowing Golden Halo around Khaled Tech logo */}
          <div
            style={{
              position: 'relative',
              width: 340,
              height: 340,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 999,
                background: 'radial-gradient(circle, rgba(245,184,0,0.28) 0%, rgba(245,184,0,0.06) 55%, transparent 74%)',
                border: `2px solid ${THEME.goldBorder}`,
                boxShadow: `0 0 70px rgba(245,184,0,0.34)`,
                transform: `scale(${1 + Math.sin(frame / 18) * 0.03})`,
              }}
            />
            <Img
              src={staticFile('assets/khaled_tech_logo.png')}
              style={{
                width: 268,
                height: 268,
                objectFit: 'contain',
                position: 'relative',
                zIndex: 2,
                filter: 'drop-shadow(0 12px 32px rgba(0,0,0,0.85))',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 780 }}>
            {ctaCards.map((c, idx) => {
              const sp = spring({
                frame: Math.max(0, frame - (outroStart + 12 + idx * 14)),
                fps,
                config: THEME.springs.snappy,
              });
              return (
                <Card3D
                  key={c.label}
                  accent="gold"
                  active
                  rotateX={2}
                  rotateY={0}
                  breatheAmp={3}
                  breathePhase={idx * 14}
                  style={{
                    padding: '24px 32px',
                    opacity: Math.min(1, sp * 1.3),
                    transform: `translateY(${(1 - sp) * 26}px) scale(${0.94 + 0.06 * sp})`,
                  }}
                >
                  <div
                    dir="rtl"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 16,
                          backgroundColor: THEME.goldSoft,
                          border: `1.5px solid ${THEME.goldBorder}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {c.icon}
                      </div>
                      <span
                        style={{
                          fontFamily: FONT_ARABIC,
                          fontWeight: 900,
                          fontSize: 32,
                          color: THEME.textPrimary,
                        }}
                      >
                        {c.label}
                      </span>
                    </div>
                    <StarSparkIcon size={24} color={THEME.gold} />
                  </div>
                </Card3D>
              );
            })}
          </div>
        </div>
      ) : null}
    </EditorialStage>
  );
};
