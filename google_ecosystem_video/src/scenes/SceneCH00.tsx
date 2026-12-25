import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, EditorialBadge, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import {
  AlertTriangleIcon,
  CheckIcon,
  CpuIcon,
  CreditCardIcon,
  LayersIcon,
} from '../components/Icons';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

export const SceneCH00: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 90);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 180);
  const s4 = rel(chapter.sentences[3]?.startFrame ?? chapter.startFrame + 280);

  // Flip from crimson shock to golden promise right at sentence 3 ("في دقيقتين فقط")
  const flipT = interpolate(frame, [s3 - 8, s3 + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const isGoldPhase = frame >= s3 - 4;

  // Phase A: Crimson Hidden Truth card
  const phaseAExit = s3 - 10;
  const cardA = useEnterExit(frame, s1, phaseAExit, 18, 10, 36);

  // 3 cost rows staggered inside red card
  const costRows = [
    { label: 'اشتراكات السكريبت والصوت', sub: 'دفعات شهرية متكررة', icon: <CreditCardIcon size={26} color={THEME.crimson} /> },
    { label: 'برامج المونتاج الثقيلة', sub: 'تعقيد وإعدادات مرهقة', icon: <LayersIcon size={26} color={THEME.crimson} /> },
    { label: 'حاسوب بمواصفات عالية', sub: 'تكلفة تجهيز مرتفعة', icon: <CpuIcon size={26} color={THEME.crimson} /> },
  ];

  // Counter explosion to +$60 / شهر at sentence 2
  const counterStart = s2 + 8;
  const counterVal = Math.round(
    interpolate(frame, [counterStart, counterStart + 28], [0, 60], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    })
  );
  const hitAge = frame - (counterStart + 24);
  const shakeX =
    hitAge >= 0 && hitAge < 12
      ? Math.sin(hitAge * 2.8) * 10 * (1 - hitAge / 12)
      : 0;
  const shakeY =
    hitAge >= 0 && hitAge < 12
      ? Math.cos(hitAge * 3.4) * 6 * (1 - hitAge / 12)
      : 0;
  const counterPop = spring({
    frame: Math.max(0, frame - counterStart),
    fps,
    config: THEME.springs.pop,
  });

  // Phase B: Golden 02:00 ring + 4 roadmap cards
  const ringEnter = useEnterExit(frame, s3, undefined, 20, 10, 30);
  const ringDraw = interpolate(frame, [s3, s3 + 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const roadmap = [
    { num: '01', name: 'Gemini', desc: 'السكريبت والخطة الهندسية', logo: 'gemini_logo.png', at: s3 + 12 },
    { num: '02', name: 'Google AI Studio', desc: 'صوت استوديو فصيح وسريع', at: s3 + 28 },
    { num: '03', name: 'Google Antigravity', desc: 'موشن جرافيك ورندر سحابي', logo: 'antigravity_logo.png', at: s3 + 44 },
    { num: '04', name: 'المراجعة والنشر', desc: 'فحص جودة وتغليف احترافي', at: s4 + 4 },
  ];

  const circumference = 2 * Math.PI * 86;

  return (
    <EditorialStage
      brollFile="broll_old_setup.mp4"
      brollOpacity={0.18}
      tint={isGoldPhase ? 'gold' : 'crimson'}
      spotlightX={isGoldPhase ? 50 : 50 + shakeX * 0.4}
      spotlightY={isGoldPhase ? 38 : 48}
      radarOpacity={isGoldPhase ? 0.55 : 0.35}
    >
      {/* Flash flip at transition from crimson to gold */}
      {frame >= s3 - 6 && frame <= s3 + 10 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 44%, rgba(245,184,0,0.32), transparent 65%)`,
            opacity: interpolate(frame, [s3 - 6, s3, s3 + 10], [0, 0.85, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* PHASE A: Hidden Truth & +$60/mo Explosion */}
      {cardA.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            width: '100%',
            maxWidth: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            opacity: cardA.opacity,
            transform: `translate(${shakeX}px, ${cardA.translateY + shakeY}px) scale(${cardA.scale})`,
          }}
        >
          <EditorialBadge
            accent="crimson"
            label="الحقيقة المخفية"
            icon={<AlertTriangleIcon size={24} color={THEME.crimson} />}
          />

          <Card3D
            accent="crimson"
            active={frame >= s2 - 6}
            rotateX={3.5}
            rotateY={-3.5}
            breatheAmp={5}
            style={{ width: 880, padding: '36px 38px' }}
          >
            <div
              dir="rtl"
              style={{
                fontFamily: FONT_ARABIC,
                fontWeight: 900,
                fontSize: 44,
                color: THEME.textPrimary,
                textAlign: 'center',
                marginBottom: 28,
                unicodeBidi: 'plaintext',
              }}
            >
              تكلفة البداية بالطريقة التقليدية
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {costRows.map((row, i) => {
                const rowAt = s1 + 14 + i * 10;
                const rowAnim = spring({
                  frame: Math.max(0, frame - rowAt),
                  fps,
                  config: THEME.springs.snappy,
                });
                const isLit = frame >= s2 - 4 + i * 6;
                return (
                  <div
                    key={row.label}
                    dir="rtl"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '20px 24px',
                      borderRadius: 18,
                      backgroundColor: isLit ? 'rgba(239,68,68,0.14)' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${isLit ? THEME.crimsonBorder : THEME.hairline}`,
                      opacity: Math.min(1, rowAnim * 1.25),
                      transform: `translateY(${(1 - rowAnim) * 24}px) scale(${0.95 + 0.05 * rowAnim})`,
                      boxShadow: isLit ? '0 0 24px rgba(239,68,68,0.20)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 14,
                          backgroundColor: 'rgba(239,68,68,0.14)',
                          border: `1px solid ${THEME.crimsonBorder}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {row.icon}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span
                          style={{
                            fontFamily: FONT_ARABIC,
                            fontWeight: 800,
                            fontSize: 30,
                            color: THEME.textPrimary,
                            unicodeBidi: 'plaintext',
                          }}
                        >
                          {row.label}
                        </span>
                        <span
                          style={{
                            fontFamily: FONT_ARABIC,
                            fontWeight: 600,
                            fontSize: 20,
                            color: THEME.textMuted,
                          }}
                        >
                          {row.sub}
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 999,
                        backgroundColor: isLit ? THEME.crimson : 'rgba(255,255,255,0.16)',
                        boxShadow: isLit ? `0 0 14px ${THEME.crimsonGlow}` : 'none',
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* +$60 / شهر Counter Explosion */}
            <div
              style={{
                marginTop: 32,
                padding: '24px 32px',
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(239,68,68,0.22), rgba(239,68,68,0.06))',
                border: `1.5px solid ${THEME.crimsonBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                opacity: frame >= counterStart - 2 ? Math.min(1, counterPop * 1.4) : 0,
                transform: `scale(${0.82 + 0.18 * counterPop})`,
                boxShadow: '0 0 38px rgba(239,68,68,0.28)',
              }}
            >
              <span
                dir="ltr"
                style={{
                  fontFamily: FONT_LATIN,
                  fontWeight: 900,
                  fontSize: 82,
                  lineHeight: 1,
                  color: THEME.crimson,
                  fontVariantNumeric: 'tabular-nums',
                  textShadow: `0 0 30px ${THEME.crimsonGlow}`,
                }}
              >
                +${counterVal}
              </span>
              <span
                dir="rtl"
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 800,
                  fontSize: 36,
                  color: THEME.textPrimary,
                }}
              >
                / شهر
              </span>
            </div>
          </Card3D>
        </div>
      ) : null}

      {/* PHASE B: Golden 02:00 Promise + 4 Numbered Cards */}
      {frame >= s3 - 4 ? (
        <div
          style={{
            position: 'absolute',
            width: '100%',
            maxWidth: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
            opacity: flipT * ringEnter.opacity,
            transform: `translateY(${ringEnter.translateY}px) scale(${ringEnter.scale})`,
          }}
        >
          {/* Glowing 02:00 ring */}
          <div style={{ position: 'relative', width: 210, height: 210 }}>
            <svg width="210" height="210" viewBox="0 0 210 210" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="105"
                cy="105"
                r="86"
                fill="rgba(245,184,0,0.06)"
                stroke="rgba(245,184,0,0.22)"
                strokeWidth="8"
              />
              <circle
                cx="105"
                cy="105"
                r="86"
                fill="none"
                stroke={THEME.gold}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - ringDraw)}
                style={{ filter: `drop-shadow(0 0 12px ${THEME.goldGlow})` }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <span
                dir="ltr"
                style={{
                  fontFamily: FONT_LATIN,
                  fontWeight: 900,
                  fontSize: 48,
                  color: THEME.goldBright,
                  fontVariantNumeric: 'tabular-nums',
                  textShadow: `0 0 24px ${THEME.goldGlow}`,
                }}
              >
                02:00
              </span>
              <span
                dir="rtl"
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 700,
                  fontSize: 19,
                  color: THEME.textSecondary,
                }}
              >
                دقيقتين فقط
              </span>
            </div>
          </div>

          <div
            dir="rtl"
            style={{
              fontFamily: FONT_ARABIC,
              fontWeight: 900,
              fontSize: 42,
              color: THEME.textPrimary,
              textAlign: 'center',
              unicodeBidi: 'plaintext',
            }}
          >
            أدوات جوجل فقط <span style={{ color: THEME.gold }}>•</span>{' '}
            <span dir="ltr" style={{ fontFamily: FONT_LATIN, color: THEME.goldBright }}>
              $0
            </span>
          </div>

          {/* 4 Branching Numbered Roadmap Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 880 }}>
            {roadmap.map((item, idx) => {
              const sp = spring({
                frame: Math.max(0, frame - item.at),
                fps,
                config: THEME.springs.snappy,
              });
              const isHighlighted = frame >= item.at + 4;
              return (
                <div
                  key={item.num}
                  dir="rtl"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '18px 26px',
                    borderRadius: 20,
                    background: isHighlighted
                      ? 'linear-gradient(135deg, rgba(245,184,0,0.16), rgba(17,19,24,0.92))'
                      : 'rgba(17,19,24,0.84)',
                    border: `1.5px solid ${isHighlighted ? THEME.goldBorder : THEME.hairline}`,
                    opacity: Math.min(1, sp * 1.2),
                    transform: `translateY(${(1 - sp) * 26 + Math.sin((frame + idx * 14) / 22) * 3}px) scale(${0.94 + 0.06 * sp})`,
                    boxShadow: isHighlighted ? '0 0 28px rgba(245,184,0,0.18), 0 14px 32px rgba(0,0,0,0.65)' : THEME.shadowCard,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <div
                      dir="ltr"
                      style={{
                        fontFamily: FONT_LATIN,
                        fontWeight: 900,
                        fontSize: 28,
                        color: THEME.bg,
                        backgroundColor: THEME.gold,
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 0 20px ${THEME.goldGlow}`,
                        flexShrink: 0,
                      }}
                    >
                      {item.num}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span
                        dir={idx < 3 ? 'ltr' : 'rtl'}
                        style={{
                          fontFamily: idx < 3 ? FONT_LATIN : FONT_ARABIC,
                          fontWeight: 800,
                          fontSize: 30,
                          color: THEME.textPrimary,
                          textAlign: 'right',
                        }}
                      >
                        {item.name}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_ARABIC,
                          fontWeight: 600,
                          fontSize: 21,
                          color: THEME.textMuted,
                        }}
                      >
                        {item.desc}
                      </span>
                    </div>
                  </div>

                  {item.logo ? (
                    <Img
                      src={staticFile(`assets/${item.logo}`)}
                      style={{ width: 46, height: 46, objectFit: 'contain' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: THEME.goldSoft,
                        border: `1px solid ${THEME.goldBorder}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckIcon size={24} color={THEME.gold} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </EditorialStage>
  );
};
