import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, EditorialBadge, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import {
  BadgeLogoIcon,
  CheckIcon,
  CloudRenderIcon,
  CodeWindowIcon,
  KeyIcon,
  PaletteIcon,
  ThermometerColdIcon,
  TypeIcon,
} from '../components/Icons';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

const CODE_LINES = [
  'export const MainComp = () => {',
  '  const fps = 30;',
  '  const theme = darkGoldHUD;',
  '  return (',
  '    <EditorialStage tint="gold">',
  '      <Card3D depth={1200} />',
  '      <CaptionsLayer karaoke />',
  '    </EditorialStage>',
  '  );',
  '};',
];

export const SceneCH03: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 95);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 170);
  const s4 = rel(chapter.sentences[3]?.startFrame ?? chapter.startFrame + 310);

  // Header Google Antigravity 3D card
  const headEnter = useEnterExit(frame, s1, undefined, 20, 10, 30);

  // Phase 1: Identity file box (01 · ملف الهوية الثابت)
  const idBox = useEnterExit(frame, s3 - 6, s4 - 10, 18, 10, 30);
  const identityItems = [
    { label: 'الألوان', meta: '#F5B800', icon: <PaletteIcon size={28} color={THEME.gold} /> },
    { label: 'خط Cairo', meta: 'RTL · 900', icon: <TypeIcon size={28} color={THEME.gold} /> },
    { label: 'الشعار', meta: 'Khaled Tech', icon: <BadgeLogoIcon size={28} color={THEME.gold} /> },
    { label: 'مفتاح الصوت', meta: 'Gemini API', icon: <KeyIcon size={28} color={THEME.gold} /> },
  ];

  // Phase 2: Dual 3D tilted panels (Code + Timeline) + 0->100% render bar
  const dualEnter = useEnterExit(frame, s4 - 4, undefined, 20, 10, 34);
  const renderEnd = Math.max(s4 + 120, chapter.endFrame - chapter.startFrame - 20);
  const renderPct = Math.round(
    interpolate(frame, [s4 + 16, renderEnd], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    })
  );

  // Intro cloud hero callout before identity box
  const cloudCard = useEnterExit(frame, s1 + 12, s3 - 10, 18, 10, 30);
  const s2Pop = spring({ frame: Math.max(0, frame - s2), fps, config: THEME.springs.pop });

  return (
    <EditorialStage
      brollFile="broll_energy_flow.mp4"
      brollOpacity={0.18}
      brollBlendMode="screen"
      tint="gold"
      spotlightX={50}
      spotlightY={45}
      radarOpacity={0.40}
    >
      {/* Persistent Top Google Antigravity Card */}
      <div
        style={{
          position: 'absolute',
          top: 310,
          width: 896,
          opacity: headEnter.opacity,
          transform: `translateY(${headEnter.translateY + Math.sin(frame / 22) * 3}px) scale(${headEnter.scale}) perspective(1200px) rotateX(2deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 28px',
          borderRadius: 24,
          background: 'linear-gradient(145deg, rgba(26,24,18,0.94), rgba(14,16,21,0.94))',
          border: `1.5px solid ${THEME.goldBorder}`,
          boxShadow: THEME.shadowGold,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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
              src={staticFile('assets/antigravity_logo.png')}
              style={{ width: 48, height: 48, objectFit: 'contain' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 36,
                color: THEME.textPrimary,
                lineHeight: 1.05,
              }}
            >
              Google Antigravity
            </span>
            <span
              dir="rtl"
              style={{
                fontFamily: FONT_ARABIC,
                fontWeight: 700,
                fontSize: 21,
                color: THEME.textMuted,
              }}
            >
              بناء الموشن جرافيك والرندر السحابي
            </span>
          </div>
        </div>
        <EditorialBadge
          label="رندر سحابي من الهاتف"
          icon={<CloudRenderIcon size={20} color={THEME.gold} />}
          style={{ fontSize: 18, padding: '8px 14px' }}
        />
      </div>

      {/* Phase 0: Cloud Magic Hero Statement (s1 -> s3) */}
      {cloudCard.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 535,
            opacity: cloudCard.opacity,
            transform: `translateY(${cloudCard.translateY}px) scale(${cloudCard.scale})`,
          }}
        >
          <Card3D
            accent="gold"
            active
            rotateX={4}
            rotateY={-4}
            breatheAmp={6}
            style={{ width: 850, padding: '56px 42px', textAlign: 'center' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 28,
                  backgroundColor: THEME.goldSoft,
                  border: `2px solid ${THEME.gold}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 38px ${THEME.goldGlow}`,
                }}
              >
                <CloudRenderIcon size={48} color={THEME.gold} strokeWidth={2.2} />
              </div>
            </div>
            <div
              dir="rtl"
              style={{
                fontFamily: FONT_ARABIC,
                fontWeight: 900,
                fontSize: 46,
                color: THEME.textPrimary,
                lineHeight: 1.35,
                marginBottom: 18,
              }}
            >
              كل المعالجة والرندر في السحابة
            </div>
            <div
              dir="rtl"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 28px',
                borderRadius: 999,
                backgroundColor: THEME.goldSoft,
                border: `1.5px solid ${THEME.goldBorder}`,
                opacity: frame >= s2 - 6 ? Math.min(1, s2Pop * 1.4) : 0.4,
                transform: `scale(${frame >= s2 - 6 ? 0.92 + 0.08 * s2Pop : 0.96})`,
              }}
            >
              <ThermometerColdIcon size={26} color={THEME.gold} />
              <span
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 800,
                  fontSize: 30,
                  color: THEME.goldBright,
                }}
              >
                بينما هاتفك بارد تماماً
              </span>
            </div>
          </Card3D>
        </div>
      ) : null}

      {/* Phase 1: Dashed Golden Identity File Box */}
      {idBox.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 485,
            width: 890,
            opacity: idBox.opacity,
            transform: `translateY(${idBox.translateY}px) scale(${idBox.scale})`,
          }}
        >
          <div
            style={{
              padding: '38px 36px',
              borderRadius: 28,
              backgroundColor: 'rgba(14, 16, 21, 0.90)',
              border: `2px dashed ${THEME.goldBorder}`,
              boxShadow: THEME.shadowGold,
              transform: `translateY(${Math.sin(frame / 22) * 4}px)`,
            }}
          >
            <div
              dir="rtl"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                marginBottom: 32,
              }}
            >
              <span
                dir="ltr"
                style={{
                  fontFamily: FONT_LATIN,
                  fontWeight: 900,
                  fontSize: 28,
                  color: THEME.bg,
                  backgroundColor: THEME.gold,
                  padding: '4px 14px',
                  borderRadius: 10,
                }}
              >
                01
              </span>
              <span
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 900,
                  fontSize: 38,
                  color: THEME.goldBright,
                }}
              >
                ملف الهوية الثابت
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
              {identityItems.map((item, idx) => {
                const litFrame = s3 + 22 + idx * 18;
                const enterSp = spring({
                  frame: Math.max(0, frame - (s3 + idx * 6)),
                  fps,
                  config: THEME.springs.snappy,
                });
                const isLit = frame >= litFrame;
                return (
                  <div
                    key={item.label}
                    dir="rtl"
                    style={{
                      padding: '28px 24px',
                      borderRadius: 22,
                      background: isLit
                        ? 'linear-gradient(145deg, rgba(245,184,0,0.18), rgba(17,19,24,0.95))'
                        : 'rgba(23,26,33,0.84)',
                      border: `1.5px solid ${isLit ? THEME.gold : THEME.hairline}`,
                      boxShadow: isLit ? '0 0 28px rgba(245,184,0,0.24)' : 'none',
                      opacity: Math.min(1, enterSp * 1.25),
                      transform: `translateY(${(1 - enterSp) * 24}px) scale(${0.94 + 0.06 * enterSp})`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 14,
                        left: 14,
                        width: 34,
                        height: 34,
                        borderRadius: 999,
                        backgroundColor: isLit ? THEME.goldSoft : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${isLit ? THEME.gold : THEME.hairline}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckIcon size={18} color={isLit ? THEME.gold : THEME.textMuted} />
                    </div>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 18,
                        backgroundColor: THEME.goldSoft,
                        border: `1px solid ${THEME.goldBorder}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_ARABIC,
                        fontWeight: 900,
                        fontSize: 30,
                        color: THEME.textPrimary,
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: FONT_LATIN,
                        fontWeight: 700,
                        fontSize: 20,
                        color: isLit ? THEME.goldBright : THEME.textMuted,
                      }}
                    >
                      {item.meta}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Phase 2: Dual 3D Tilted Code + Timeline Panels + Render Progress */}
      {dualEnter.opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 485,
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            opacity: dualEnter.opacity,
            transform: `translateY(${dualEnter.translateY}px) scale(${dualEnter.scale})`,
          }}
        >
          <div style={{ display: 'flex', gap: 20, width: '100%', justifyContent: 'space-between' }}>
            {/* Left Tilted Card: Glowing Auto-Typed Code */}
            <div style={{ flex: 1 }}>
              <Card3D
                accent="gold"
                active
                rotateX={4}
                rotateY={7}
                breatheAmp={4}
                breathePhase={0}
                style={{ padding: '24px 22px', height: 470 }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 18,
                    paddingBottom: 12,
                    borderBottom: `1px solid ${THEME.hairline}`,
                  }}
                >
                  <CodeWindowIcon size={22} color={THEME.gold} />
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: FONT_LATIN,
                      fontWeight: 800,
                      fontSize: 20,
                      color: THEME.goldBright,
                    }}
                  >
                    MainComp.tsx
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                  {CODE_LINES.map((line, i) => {
                    const lineProgress = interpolate(
                      frame,
                      [s4 + 8 + i * 7, s4 + 20 + i * 7],
                      [0, 1],
                      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                    );
                    const shownChars = Math.floor(line.length * lineProgress);
                    return (
                      <div
                        key={i}
                        dir="ltr"
                        style={{
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                          fontSize: 18,
                          lineHeight: 1.35,
                          color:
                            i === 4 || i === 5 || i === 6
                              ? THEME.goldBright
                              : i === 2
                              ? '#FFFFFF'
                              : '#A7B0C0',
                          whiteSpace: 'pre',
                          minHeight: 24,
                        }}
                      >
                        <span style={{ color: 'rgba(255,255,255,0.22)', marginRight: 10 }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {line.slice(0, shownChars)}
                        {lineProgress > 0 && lineProgress < 1 ? (
                          <span style={{ color: THEME.gold }}>▌</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Card3D>
            </div>

            {/* Right Tilted Card: Multi-Layer Timeline */}
            <div style={{ flex: 1 }}>
              <Card3D
                accent="gold"
                active
                rotateX={4}
                rotateY={-7}
                breatheAmp={4}
                breathePhase={16}
                style={{ padding: '24px 22px', height: 470 }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 22,
                    paddingBottom: 12,
                    borderBottom: `1px solid ${THEME.hairline}`,
                  }}
                >
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: FONT_LATIN,
                      fontWeight: 800,
                      fontSize: 20,
                      color: THEME.goldBright,
                    }}
                  >
                    Timeline
                  </span>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: FONT_LATIN,
                      fontWeight: 700,
                      fontSize: 17,
                      color: THEME.textMuted,
                    }}
                  >
                    1080×1920 · 30fps
                  </span>
                </div>

                {/* Animated Playhead */}
                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 22, paddingTop: 14 }}>
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${8 + (renderPct / 100) * 86}%`,
                      width: 2.5,
                      backgroundColor: THEME.gold,
                      boxShadow: `0 0 12px ${THEME.goldGlow}`,
                      zIndex: 10,
                    }}
                  />
                  {[
                    { name: 'Video', color: THEME.gold, bars: [0, 34, 68] },
                    { name: 'Captions', color: '#FFFFFF', bars: [4, 24, 48, 72] },
                    { name: 'SFX', color: THEME.goldBright, bars: [8, 40, 62, 82] },
                  ].map((track, ti) => (
                    <div key={track.name} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <span
                        dir="ltr"
                        style={{
                          fontFamily: FONT_LATIN,
                          fontWeight: 700,
                          fontSize: 18,
                          color: THEME.textSecondary,
                        }}
                      >
                        {track.name}
                      </span>
                      <div
                        style={{
                          position: 'relative',
                          height: 48,
                          borderRadius: 12,
                          backgroundColor: 'rgba(255,255,255,0.04)',
                          border: `1px solid ${THEME.hairline}`,
                          overflow: 'hidden',
                        }}
                      >
                        {track.bars.map((leftPct, bi) => {
                          const w = ti === 0 ? 28 : ti === 1 ? 18 : 12;
                          return (
                            <div
                              key={bi}
                              style={{
                                position: 'absolute',
                                left: `${leftPct}%`,
                                top: 6,
                                bottom: 6,
                                width: `${w}%`,
                                borderRadius: 8,
                                backgroundColor:
                                  ti === 1
                                    ? 'rgba(255,255,255,0.20)'
                                    : 'rgba(245,184,0,0.28)',
                                border: `1px solid ${track.color}`,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </Card3D>
            </div>
          </div>

          {/* Cloud Render 0% -> 100% Bar + Cold Phone Badge */}
          <Card3D
            accent="gold"
            active
            rotateX={2}
            rotateY={0}
            breatheAmp={3}
            style={{ width: '100%', padding: '28px 34px' }}
          >
            <div
              dir="rtl"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CloudRenderIcon size={24} color={THEME.gold} />
                <span
                  style={{
                    fontFamily: FONT_ARABIC,
                    fontWeight: 800,
                    fontSize: 28,
                    color: THEME.textPrimary,
                  }}
                >
                  الرندر السحابي
                </span>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: FONT_LATIN,
                    fontWeight: 900,
                    fontSize: 32,
                    color: THEME.goldBright,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {renderPct}%
                </span>
              </div>

              <div
                dir="rtl"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 18px',
                  borderRadius: 999,
                  backgroundColor: THEME.goldSoft,
                  border: `1px solid ${THEME.goldBorder}`,
                }}
              >
                <ThermometerColdIcon size={20} color={THEME.gold} />
                <span
                  style={{
                    fontFamily: FONT_ARABIC,
                    fontWeight: 800,
                    fontSize: 22,
                    color: THEME.goldBright,
                  }}
                >
                  حرارة الهاتف: بارد 100%
                </span>
              </div>
            </div>

            <div
              style={{
                height: 16,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.08)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${renderPct}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${THEME.gold}, ${THEME.goldBright})`,
                  boxShadow: `0 0 22px ${THEME.goldGlow}`,
                }}
              />
            </div>
          </Card3D>
        </div>
      ) : null}
    </EditorialStage>
  );
};
