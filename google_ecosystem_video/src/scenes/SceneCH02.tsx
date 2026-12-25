import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, EditorialBadge, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import { BoltIcon, CheckIcon, MicOffIcon, SliderIcon } from '../components/Icons';
import voiceEnergy from '../data/voice_energy.json';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

export const SceneCH02: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absFrame = chapter.startFrame + frame;

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 95);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 210);

  const headEnter = useEnterExit(frame, s1, undefined, 18, 10, 26);
  const panelEnter = useEnterExit(frame, s1 + 8, undefined, 20, 10, 32);

  // Audio-reactive 32-bar golden waveform driven by actual measured voice_full.wav RMS energy
  // with smooth 6-frame analyzer decay so brief comma pauses stay visually sculpted
  const energyList = voiceEnergy as number[];
  const getDecayedEnergy = (idx: number) => {
    let val = 0;
    for (let k = 0; k < 8; k++) {
      const i = Math.min(energyList.length - 1, Math.max(0, idx - k));
      val = Math.max(val, (energyList[i] ?? 0) * Math.pow(0.82, k));
    }
    return val;
  };
  const baseEnergy = getDecayedEnergy(absFrame);
  const bars = Array.from({ length: 32 }, (_, i) => {
    const centerDist = Math.abs(i - 15.5) / 15.5;
    const envelope = Math.cos(centerDist * Math.PI * 0.44);
    const sampleIdx = absFrame - Math.floor(Math.abs(i - 16) * 0.65);
    const localE = getDecayedEnergy(sampleIdx);
    const harmonic = 0.48 + 0.52 * Math.abs(Math.sin(frame * 0.20 + i * 0.58));
    const idleFloor = 22 + 24 * envelope * (0.5 + 0.5 * Math.sin(frame * 0.14 + i * 0.45));
    const h = idleFloor + localE * envelope * harmonic * 172;
    return Math.min(204, Math.max(20, h));
  });

  // 3 tuning sliders moving smoothly to ideal positions
  const sliders = [
    {
      label: 'النبرة',
      value: 'عميقة وواثقة',
      pct: interpolate(frame, [s2, s2 + 26], [18, 92], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }),
      at: s2,
      icon: <SliderIcon size={24} color={THEME.gold} />,
      accent: 'gold' as const,
    },
    {
      label: 'الإيقاع',
      value: 'سريع وحماسي',
      pct: interpolate(frame, [s2 + 18, s2 + 44], [24, 88], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }),
      at: s2 + 14,
      icon: <BoltIcon size={22} color={THEME.gold} />,
      accent: 'gold' as const,
    },
    {
      label: 'المايكروفون',
      value: 'غير مطلوب',
      pct: interpolate(frame, [s3 + 8, s3 + 30], [70, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }),
      at: s3 + 4,
      icon: <MicOffIcon size={24} color={THEME.crimson} />,
      accent: 'crimson' as const,
    },
  ];

  return (
    <EditorialStage tint="gold" spotlightX={50} spotlightY={46} radarOpacity={0.44}>
      <div
        style={{
          width: 880,
          display: 'flex',
          flexDirection: 'column',
          gap: 30,
          alignItems: 'center',
        }}
      >
        {/* Header Card */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '24px 32px',
            borderRadius: 24,
            background: 'linear-gradient(145deg, rgba(26,24,18,0.94), rgba(14,16,21,0.94))',
            border: `1.5px solid ${THEME.goldBorder}`,
            boxShadow: THEME.shadowGold,
            opacity: headEnter.opacity,
            transform: `translateY(${headEnter.translateY + Math.sin(frame / 22) * 3}px) scale(${headEnter.scale})`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 38,
                color: THEME.textPrimary,
                lineHeight: 1.05,
              }}
            >
              Google AI Studio <span style={{ color: THEME.gold }}>·</span> API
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
              محرك توليد التعليق الصوتي الفصيح
            </span>
          </div>
          <EditorialBadge
            label="جودة استوديو مجانية"
            icon={<CheckIcon size={20} color={THEME.gold} />}
          />
        </div>

        {/* Live 32-Bar Audio-Reactive Waveform Panel */}
        <div
          style={{
            width: '100%',
            opacity: panelEnter.opacity,
            transform: `translateY(${panelEnter.translateY}px) scale(${panelEnter.scale})`,
          }}
        >
          <Card3D
            accent="gold"
            active
            rotateX={2.5}
            rotateY={-2.5}
            breatheAmp={4}
            style={{ width: '100%', padding: '36px 36px' }}
          >
            <div
              dir="rtl"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 22,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 800,
                  fontSize: 26,
                  color: THEME.textPrimary,
                }}
              >
                الموجة الصوتية الحية
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    backgroundColor: THEME.gold,
                    boxShadow: `0 0 14px ${THEME.goldGlow}`,
                    opacity: 0.65 + baseEnergy * 0.35,
                  }}
                />
                <span
                  dir="ltr"
                  style={{
                    fontFamily: FONT_LATIN,
                    fontWeight: 700,
                    fontSize: 20,
                    color: THEME.goldBright,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  48kHz · LIVE
                </span>
              </div>
            </div>

            {/* 32 Golden Bars */}
            <div
              style={{
                height: 228,
                padding: '16px 14px',
                borderRadius: 20,
                backgroundColor: 'rgba(8, 9, 11, 0.72)',
                border: `1px solid ${THEME.hairline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              {bars.map((h, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: h,
                    borderRadius: 999,
                    background: `linear-gradient(180deg, ${THEME.goldBright} 0%, ${THEME.gold} 62%, rgba(245,184,0,0.32) 100%)`,
                    boxShadow: h > 105 ? `0 0 14px rgba(245,184,0,0.45)` : 'none',
                  }}
                />
              ))}
            </div>

            {/* 3 Sliders / Studio Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 32 }}>
              {sliders.map((sl, idx) => {
                const sp = spring({
                  frame: Math.max(0, frame - (s1 + 20 + idx * 5)),
                  fps,
                  config: THEME.springs.snappy,
                });
                const isLit = frame >= sl.at;
                const fillColor = sl.accent === 'crimson' ? THEME.crimson : THEME.gold;
                const badgeBg = sl.accent === 'crimson' ? THEME.crimsonSoft : THEME.goldSoft;
                const badgeBorder = sl.accent === 'crimson' ? THEME.crimsonBorder : THEME.goldBorder;
                return (
                  <div
                    key={sl.label}
                    dir="rtl"
                    style={{
                      padding: '20px 24px',
                      borderRadius: 18,
                      backgroundColor: isLit ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.02)',
                      border: `1.5px solid ${isLit ? badgeBorder : THEME.hairline}`,
                      opacity: Math.min(1, sp * 1.25),
                      transform: `translateY(${(1 - sp) * 20}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {sl.icon}
                        <span
                          style={{
                            fontFamily: FONT_ARABIC,
                            fontWeight: 800,
                            fontSize: 28,
                            color: THEME.textPrimary,
                          }}
                        >
                          {sl.label}
                        </span>
                      </div>
                      <span
                        style={{
                          padding: '6px 16px',
                          borderRadius: 999,
                          backgroundColor: badgeBg,
                          border: `1px solid ${badgeBorder}`,
                          fontFamily: FONT_ARABIC,
                          fontWeight: 800,
                          fontSize: 22,
                          color: sl.accent === 'crimson' ? '#FCA5A5' : THEME.goldBright,
                        }}
                      >
                        {sl.value}
                      </span>
                    </div>

                    {/* Track + Animated Knob */}
                    <div
                      style={{
                        position: 'relative',
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: 'rgba(255,255,255,0.10)',
                      }}
                    >
                      <div
                        style={{
                          width: `${sl.pct}%`,
                          height: '100%',
                          borderRadius: 999,
                          backgroundColor: fillColor,
                          boxShadow: `0 0 12px ${sl.accent === 'crimson' ? THEME.crimsonGlow : THEME.goldGlow}`,
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          right: `${sl.pct}%`,
                          width: 22,
                          height: 22,
                          marginTop: -11,
                          marginRight: -11,
                          borderRadius: 999,
                          backgroundColor: '#FFFFFF',
                          border: `3px solid ${fillColor}`,
                          boxShadow: `0 0 14px ${sl.accent === 'crimson' ? THEME.crimsonGlow : THEME.goldGlow}`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card3D>
        </div>

        {/* Bottom concise API sync tag */}
        <div
          dir="rtl"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: interpolate(frame, [s3 - 4, s3 + 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${interpolate(frame, [s3 - 4, s3 + 12], [18, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.22, 1, 0.36, 1),
            })}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_ARABIC,
              fontWeight: 700,
              fontSize: 26,
              color: THEME.textSecondary,
            }}
          >
            مزامنة بالملي ثانية • بدون أي اشتراك شهري
          </span>
        </div>
      </div>
    </EditorialStage>
  );
};
