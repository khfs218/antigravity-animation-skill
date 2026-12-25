import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Card3D, EditorialBadge, useEnterExit } from '../components/Card3D';
import { EditorialStage } from '../components/EditorialStage';
import {
  CheckIcon,
  HeadlineIcon,
  ImageFrameIcon,
  PulseChartIcon,
  ScanIcon,
} from '../components/Icons';
import { FONT_ARABIC, FONT_LATIN } from '../fonts';
import { THEME } from '../theme';
import { ChapterTiming } from '../types';

interface SceneProps {
  chapter: ChapterTiming;
}

export const SceneCH04: React.FC<SceneProps> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = (abs: number) => Math.max(0, abs - chapter.startFrame);
  const s1 = rel(chapter.sentences[0]?.startFrame ?? chapter.startFrame);
  const s2 = rel(chapter.sentences[1]?.startFrame ?? chapter.startFrame + 95);
  const s3 = rel(chapter.sentences[2]?.startFrame ?? chapter.startFrame + 230);

  const headEnter = useEnterExit(frame, s1, undefined, 18, 10, 24);
  const scannerEnter = useEnterExit(frame, s1 + 10, undefined, 20, 10, 32);

  // Golden scanner beam sweeps top -> bottom across mini vertical frame during s2
  const scanPct = interpolate(frame, [s2, s2 + 105], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const checks = [
    { label: 'اتصال الخط العربي', sub: 'Cairo RTL سليم 100%', at: s2 + 22 },
    { label: 'الهوامش الآمنة', sub: 'بلا أي تداخل بصري', at: s2 + 52 },
    { label: 'تباين الألوان', sub: 'وضوح فائق على الداكن', at: s2 + 82 },
  ];

  // Packaging card pops at s3
  const packEnter = useEnterExit(frame, s3 - 4, undefined, 18, 10, 30);
  const packBadges = [
    { label: 'فكرة غلاف خاطفة', icon: <ImageFrameIcon size={24} color={THEME.gold} /> },
    { label: 'عنوان عالي النقر', icon: <HeadlineIcon size={24} color={THEME.gold} /> },
    { label: 'وصف متوافق', icon: <PulseChartIcon size={24} color={THEME.gold} /> },
  ];

  return (
    <EditorialStage tint="gold" spotlightX={50} spotlightY={44} radarOpacity={0.42}>
      <div style={{ width: 890, display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center' }}>
        {/* Header Visual QA · Gemini */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 30px',
            borderRadius: 24,
            background: 'linear-gradient(145deg, rgba(26,24,18,0.94), rgba(14,16,21,0.94))',
            border: `1.5px solid ${THEME.goldBorder}`,
            boxShadow: THEME.shadowGold,
            opacity: headEnter.opacity,
            transform: `translateY(${headEnter.translateY + Math.sin(frame / 22) * 3}px) scale(${headEnter.scale})`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Img
              src={staticFile('assets/gemini_logo.png')}
              style={{ width: 48, height: 48, objectFit: 'contain' }}
            />
            <span
              dir="ltr"
              style={{
                fontFamily: FONT_LATIN,
                fontWeight: 900,
                fontSize: 36,
                color: THEME.textPrimary,
              }}
            >
              Visual QA <span style={{ color: THEME.gold }}>·</span> Gemini
            </span>
          </div>
          <EditorialBadge
            label="فحص الجودة"
            icon={<ScanIcon size={20} color={THEME.gold} />}
          />
        </div>

        {/* Main Scanner Frame + 3 Checks */}
        <div
          style={{
            width: '100%',
            opacity: scannerEnter.opacity,
            transform: `translateY(${scannerEnter.translateY}px) scale(${scannerEnter.scale})`,
          }}
        >
          <Card3D
            accent="gold"
            active
            rotateX={2.5}
            rotateY={-2}
            breatheAmp={4}
            style={{ width: '100%', padding: '34px 34px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 34 }}>
              {/* Left: Mini 9:16 Vertical Phone Preview with Scanning Laser Beam */}
              <div
                style={{
                  position: 'relative',
                  width: 270,
                  height: 470,
                  borderRadius: 28,
                  backgroundColor: '#0A0B0F',
                  border: `2px solid ${THEME.goldBorder}`,
                  boxShadow: THEME.shadowDeep,
                  overflow: 'hidden',
                  flexShrink: 0,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {/* Safe zone dashed box */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '46px 16px 86px 16px',
                    border: '1px dashed rgba(245,184,0,0.28)',
                    borderRadius: 12,
                    pointerEvents: 'none',
                  }}
                />
                {/* Mock HUD pills */}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ width: 58, height: 14, borderRadius: 999, backgroundColor: THEME.goldSoft, border: `1px solid ${THEME.goldBorder}` }} />
                  <div style={{ width: 70, height: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.10)' }} />
                </div>
                {/* Mock Hero Card */}
                <div
                  style={{
                    padding: '20px 14px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(245,184,0,0.10)',
                    border: `1px solid ${THEME.goldBorder}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ width: '78%', height: 12, borderRadius: 999, backgroundColor: THEME.gold }} />
                  <div style={{ width: '56%', height: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.4)' }} />
                  <div style={{ width: '88%', height: 48, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', border: `1px solid ${THEME.hairline}` }} />
                </div>
                {/* Mock Caption Pill */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(10,12,16,0.9)',
                    border: `1px solid ${THEME.goldBorder}`,
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <div style={{ width: 32, height: 8, borderRadius: 999, backgroundColor: '#FFFFFF' }} />
                  <div style={{ width: 42, height: 8, borderRadius: 999, backgroundColor: THEME.gold }} />
                  <div style={{ width: 28, height: 8, borderRadius: 999, backgroundColor: '#FFFFFF' }} />
                </div>

                {/* Golden Scanner Laser Beam */}
                {frame >= s2 - 6 && scanPct < 100 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: `${scanPct}%`,
                      height: 4,
                      backgroundColor: THEME.goldBright,
                      boxShadow: `0 0 24px 8px rgba(245,184,0,0.58)`,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        left: 0,
                        right: 0,
                        height: 60,
                        background: 'linear-gradient(180deg, transparent, rgba(245,184,0,0.22))',
                      }}
                    />
                  </div>
                ) : null}
              </div>

              {/* Right: 3 Checkmarks lighting sequentially */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
                {checks.map((ck, idx) => {
                  const isLit = frame >= ck.at;
                  const sp = spring({
                    frame: Math.max(0, frame - ck.at),
                    fps,
                    config: THEME.springs.pop,
                  });
                  return (
                    <div
                      key={ck.label}
                      dir="rtl"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '24px 26px',
                        borderRadius: 20,
                        background: isLit
                          ? 'linear-gradient(135deg, rgba(245,184,0,0.16), rgba(17,19,24,0.94))'
                          : 'rgba(255,255,255,0.025)',
                        border: `1.5px solid ${isLit ? THEME.gold : THEME.hairline}`,
                        boxShadow: isLit ? '0 0 26px rgba(245,184,0,0.22)' : 'none',
                        opacity: isLit ? 1 : 0.45,
                        transform: `scale(${isLit ? 0.96 + 0.04 * sp : 1})`,
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span
                          style={{
                            fontFamily: FONT_ARABIC,
                            fontWeight: 900,
                            fontSize: 30,
                            color: THEME.textPrimary,
                          }}
                        >
                          {ck.label}
                        </span>
                        <span
                          style={{
                            fontFamily: FONT_ARABIC,
                            fontWeight: 600,
                            fontSize: 20,
                            color: isLit ? THEME.goldBright : THEME.textMuted,
                          }}
                        >
                          {ck.sub}
                        </span>
                      </div>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 999,
                          backgroundColor: isLit ? THEME.gold : 'rgba(255,255,255,0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: isLit ? `0 0 18px ${THEME.goldGlow}` : 'none',
                        }}
                      >
                        <CheckIcon size={24} color={isLit ? THEME.bg : THEME.textMuted} strokeWidth={3.2} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card3D>
        </div>

        {/* Bottom Packaging Card: التغليف للخوارزمية */}
        {packEnter.opacity > 0.01 ? (
          <div
            style={{
              width: '100%',
              opacity: packEnter.opacity,
              transform: `translateY(${packEnter.translateY}px) scale(${packEnter.scale})`,
            }}
          >
            <Card3D
              accent="gold"
              active
              rotateX={2}
              rotateY={0}
              breatheAmp={3}
              style={{ width: '100%', padding: '28px 30px' }}
            >
              <div
                dir="rtl"
                style={{
                  fontFamily: FONT_ARABIC,
                  fontWeight: 900,
                  fontSize: 30,
                  color: THEME.goldBright,
                  textAlign: 'center',
                  marginBottom: 20,
                }}
              >
                التغليف للخوارزمية
              </div>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'space-between' }}>
                {packBadges.map((b, i) => {
                  const sp = spring({
                    frame: Math.max(0, frame - (s3 + 8 + i * 10)),
                    fps,
                    config: THEME.springs.snappy,
                  });
                  return (
                    <div
                      key={b.label}
                      dir="rtl"
                      style={{
                        flex: 1,
                        padding: '18px 14px',
                        borderRadius: 18,
                        backgroundColor: THEME.goldSoft,
                        border: `1.5px solid ${THEME.goldBorder}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        opacity: Math.min(1, sp * 1.25),
                        transform: `translateY(${(1 - sp) * 20}px) scale(${0.92 + 0.08 * sp})`,
                        textAlign: 'center',
                      }}
                    >
                      {b.icon}
                      <span
                        style={{
                          fontFamily: FONT_ARABIC,
                          fontWeight: 800,
                          fontSize: 22,
                          color: THEME.textPrimary,
                        }}
                      >
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card3D>
          </div>
        ) : null}
      </div>
    </EditorialStage>
  );
};
