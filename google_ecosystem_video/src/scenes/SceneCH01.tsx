import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, EditorialBadge, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import { CameraLensIcon, CheckIcon, CrossIcon } from '../components/Icons';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

export const SceneCH01: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 80);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 160);
  const s4 = rel(chapter.sentences[3]?.startFrame ?? chapter.startFrame + 210);
  const s5 = rel(chapter.sentences[4]?.startFrame ?? chapter.startFrame + 280);
  const s6 = rel(chapter.sentences[5]?.startFrame ?? chapter.startFrame + 350);
  const s7 = rel(chapter.sentences[6]?.startFrame ?? chapter.startFrame + 420);

  // Header Gemini card stays anchored throughout
  const headEnter = useEnterExit(frame, s1, undefined, 18, 10, 24);

  // Bad prompt crossed-out card (sentence 2 -> exits cleanly before formula)
  const badCard = useEnterExit(frame, s2, s3 - 8, 16, 10, 32);
  const strikeDraw = interpolate(frame, [s2 + 18, s2 + 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // 3-step formula cards (appear dimmed at s3, light up strictly on s4 / s5 / s6)
  const formulaWrap = useEnterExit(frame, s3 - 2, s7 - 10, 18, 10, 28);
  const formulaItems = [
    {
      num: '01',
      tag: 'HOOK',
      desc: 'رقم أو حقيقة تخطف أول 3 ثوانٍ',
      litAt: s4,
    },
    {
      num: '02',
      tag: 'VALUE',
      desc: 'خطوات عملية متسلسلة بلا حشو',
      litAt: s5,
    },
    {
      num: '03',
      tag: 'CTA',
      desc: 'نهاية تحفّز الحفظ والمشاركة',
      litAt: s6,
    },
  ];

  // Storyboard view at sentence 7
  const storyEnter = useEnterExit(frame, s7 - 4, undefined, 20, 10, 32);
  const lensProgress = interpolate(frame, [s7 + 12, s7 + 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const shots = [
    { time: '00:00', title: 'مشهد الصدمة والوعد', cam: 'Zoom Punch · 3D' },
    { time: '00:18', title: 'المعادلة الثلاثية للسكريبت', cam: 'Stagger Slide' },
    { time: '00:42', title: 'لوحة الموجة والذروة', cam: 'Tilt Reveal' },
  ];

  return (
    <EditorialStage tint="gold" spotlightX={50} spotlightY={40} radarOpacity={0.42}>
      {/* Anchored Gemini Identity Header */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          width: 880,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 30px',
          borderRadius: 24,
          background: 'linear-gradient(145deg, rgba(26,24,18,0.92), rgba(14,16,21,0.92))',
          border: `1.5px solid ${THEME.goldBorder}`,
          boxShadow: THEME.shadowGold,
          opacity: headEnter.opacity,
          transform: `translateY(${headEnter.translateY + Math.sin(frame / 22) * 3}px) scale(${headEnter.scale})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: `1px solid ${THEME.hairline}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile('assets/gemini_logo.png')}
              style={{ width: 48, height: 48, objectFit: 'contain' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 40,
                color: THEME.textPrimary,
                lineHeight: 1.05,
              }}
            >
              Gemini
            </span>
            <span
              dir="rtl"
              style={{
                fontFamily: FONT_ARABIC,
                fontWeight: 700,
                fontSize: 22,
                color: THEME.textMuted,
              }}
            >
              هندسة السكريبت والخطّة البصرية
            </span>
          </div>
        </div>
        <EditorialBadge label="مجاني" icon={<CheckIcon size={20} color={THEME.gold} />} />
      </div>

      {/* Phase 1: Slanted Red Bad Prompt with Animated SVG Strike */}
      {badCard.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 510,
            opacity: badCard.opacity,
            transform: `translateY(${badCard.translateY}px) scale(${badCard.scale}) rotate(-3deg)`,
          }}
        >
          <Card3D
            accent="crimson"
            active
            rotateX={4}
            rotateY={4}
            breatheAmp={6}
            style={{ width: 840, padding: '56px 46px', textAlign: 'center' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 999,
                  backgroundColor: THEME.crimsonSoft,
                  border: `2px solid ${THEME.crimsonBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CrossIcon size={34} color={THEME.crimson} strokeWidth={3.2} />
              </div>
            </div>
            <div
              dir="rtl"
              style={{
                fontFamily: FONT_ARABIC,
                fontWeight: 700,
                fontSize: 26,
                color: '#FCA5A5',
                marginBottom: 14,
              }}
            >
              أكبر خطأ يقع فيه الجميع
            </div>
            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                padding: '10px 24px',
              }}
            >
              <span
                dir="rtl"
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 900,
                  fontSize: 54,
                  color: THEME.textPrimary,
                  unicodeBidi: 'plaintext',
                }}
              >
                أعطني فكرة فيديو
              </span>
              {/* Animated SVG strikethrough */}
              <svg
                viewBox="0 0 560 90"
                style={{
                  position: 'absolute',
                  inset: '-6px -18px',
                  width: 'calc(100% + 36px)',
                  height: 'calc(100% + 12px)',
                  pointerEvents: 'none',
                }}
              >
                <path
                  d="M12 68 L548 22"
                  stroke={THEME.crimson}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={540}
                  strokeDashoffset={540 * (1 - strikeDraw)}
                  style={{ filter: `drop-shadow(0 0 12px ${THEME.crimsonGlow})` }}
                />
              </svg>
            </div>
            <div
              dir="rtl"
              style={{
                marginTop: 28,
                fontFamily: FONT_ARABIC,
                fontWeight: 600,
                fontSize: 26,
                color: THEME.textMuted,
              }}
            >
              النتيجة: سكريبت ممل وتفاعل صفري
            </div>
          </Card3D>
        </div>
      ) : null}

      {/* Phase 2: The 3-Step Formula */}
      {formulaWrap.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 475,
            width: 880,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: formulaWrap.opacity,
            transform: `translateY(${formulaWrap.translateY}px) scale(${formulaWrap.scale})`,
          }}
        >
          <div
            dir="rtl"
            style={{
              fontFamily: FONT_ARABIC,
              fontWeight: 900,
              fontSize: 38,
              color: THEME.goldBright,
              textAlign: 'center',
              marginBottom: 4,
            }}
          >
            المعادلة الثلاثية للهندسة الذكية
          </div>

          {formulaItems.map((item, idx) => {
            const enterSp = spring({
              frame: Math.max(0, frame - (s3 + idx * 5)),
              fps,
              config: THEME.springs.snappy,
            });
            const isLit = frame >= item.litAt;
            const litSp = spring({
              frame: Math.max(0, frame - item.litAt),
              fps,
              config: THEME.springs.pop,
            });

            return (
              <div
                key={item.num}
                dir="rtl"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '28px 32px',
                  borderRadius: 24,
                  background: isLit
                    ? 'linear-gradient(135deg, rgba(245,184,0,0.18), rgba(17,19,24,0.95))'
                    : 'rgba(17,19,24,0.72)',
                  border: `1.5px solid ${isLit ? THEME.gold : THEME.hairline}`,
                  boxShadow: isLit ? THEME.shadowGold : THEME.shadowCard,
                  opacity: (isLit ? 1 : 0.45) * Math.min(1, enterSp * 1.25),
                  transform: `translateY(${(1 - enterSp) * 28 + Math.sin((frame + idx * 15) / 22) * 4}px) scale(${(0.95 + 0.05 * enterSp) * (isLit ? 1 + 0.025 * litSp : 1)})`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <div
                    dir="ltr"
                    style={{
                      fontFamily: FONT_LATIN,
                      fontWeight: 900,
                      fontSize: 32,
                      color: isLit ? THEME.bg : THEME.gold,
                      backgroundColor: isLit ? THEME.gold : THEME.goldSoft,
                      width: 72,
                      height: 72,
                      borderRadius: 18,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: isLit ? `0 0 24px ${THEME.goldGlow}` : 'none',
                      flexShrink: 0,
                    }}
                  >
                    {item.num}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: FONT_LATIN,
                        fontWeight: 900,
                        fontSize: 36,
                        color: isLit ? THEME.goldBright : THEME.textPrimary,
                        textAlign: 'right',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {item.tag}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_ARABIC,
                        fontWeight: 700,
                        fontSize: 28,
                        color: THEME.textPrimary,
                        unicodeBidi: 'plaintext',
                      }}
                    >
                      {item.desc}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 999,
                    backgroundColor: isLit ? THEME.goldSoft : 'rgba(255,255,255,0.05)',
                    border: `1.5px solid ${isLit ? THEME.gold : THEME.hairline}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: isLit ? 1 : 0.35,
                  }}
                >
                  <CheckIcon size={26} color={isLit ? THEME.gold : THEME.textMuted} />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Phase 3: Interactive Storyboard Timeline with Moving Camera Lens */}
      {storyEnter.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 475,
            width: 880,
            opacity: storyEnter.opacity,
            transform: `translateY(${storyEnter.translateY}px) scale(${storyEnter.scale})`,
          }}
        >
          <Card3D
            accent="gold"
            active
            rotateX={3}
            rotateY={-2}
            breatheAmp={4}
            style={{ width: 880, padding: '36px 36px' }}
          >
            <div
              dir="rtl"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 28,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <CameraLensIcon size={30} color={THEME.gold} />
                <span
                  dir="ltr"
                  style={{
                    fontFamily: FONT_LATIN,
                    fontWeight: 900,
                    fontSize: 32,
                    color: THEME.goldBright,
                  }}
                >
                  Storyboard
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 700,
                  fontSize: 22,
                  color: THEME.textMuted,
                }}
              >
                تقسيم المشاهد بالثانية
              </span>
            </div>

            {/* Active Moving Lens Timeline */}
            <div
              style={{
                position: 'relative',
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.10)',
                marginBottom: 30,
              }}
            >
              <div
                style={{
                  width: `${lensProgress * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${THEME.goldSoft}, ${THEME.gold})`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: -22,
                  left: `calc(${lensProgress * 92}% + 10px)`,
                  width: 50,
                  height: 50,
                  borderRadius: 999,
                  backgroundColor: THEME.surfaceElevated,
                  border: `2px solid ${THEME.gold}`,
                  boxShadow: `0 0 24px ${THEME.goldGlow}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: 'translateX(-50%)',
                }}
              >
                <CameraLensIcon size={24} color={THEME.gold} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {shots.map((shot, i) => {
                const activeBand =
                  lensProgress >= i * 0.32 && (i === 2 || lensProgress < (i + 1) * 0.34);
                const sp = spring({
                  frame: Math.max(0, frame - (s7 + 6 + i * 6)),
                  fps,
                  config: THEME.springs.snappy,
                });
                return (
                  <div
                    key={shot.time}
                    dir="rtl"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '22px 26px',
                      borderRadius: 18,
                      backgroundColor: activeBand ? THEME.goldSoft : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${activeBand ? THEME.gold : THEME.hairline}`,
                      opacity: Math.min(1, sp * 1.25),
                      transform: `translateY(${(1 - sp) * 20}px)`,
                      boxShadow: activeBand ? '0 0 26px rgba(245,184,0,0.22)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <span
                        dir="ltr"
                        style={{
                          fontFamily: FONT_LATIN,
                          fontWeight: 900,
                          fontSize: 28,
                          color: activeBand ? THEME.bg : THEME.gold,
                          backgroundColor: activeBand ? THEME.gold : 'rgba(245,184,0,0.14)',
                          padding: '8px 16px',
                          borderRadius: 12,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {shot.time}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_ARABIC,
                          fontWeight: 800,
                          fontSize: 28,
                          color: THEME.textPrimary,
                        }}
                      >
                        {shot.title}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: FONT_LATIN,
                        fontWeight: 700,
                        fontSize: 19,
                        color: activeBand ? THEME.goldBright : THEME.textMuted,
                      }}
                    >
                      {shot.cam}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card3D>
        </div>
      ) : null}
    </EditorialStage>
  );
};
