import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CaptionsLayer } from './components/CaptionsLayer';
import { CinemaFinishOverlay } from './components/EditorialStage';
import { HudLayer } from './components/HudLayer';
import captionsData from './data/captions.json';
import timelineData from './data/timeline.json';
import { SceneCH00 } from './scenes/SceneCH00';
import { SceneCH01 } from './scenes/SceneCH01';
import { SceneCH02 } from './scenes/SceneCH02';
import { SceneCH03 } from './scenes/SceneCH03';
import { SceneCH04 } from './scenes/SceneCH04';
import { SceneCH05 } from './scenes/SceneCH05';
import { THEME } from './theme';
import { CaptionsData, TimelineData } from './types';

const timeline = timelineData as TimelineData;
const captions = captionsData as CaptionsData;

export const MainComp: React.FC = () => {
  const frame = useCurrentFrame();
  const chapters = timeline.chapters;

  // Ultra-subtle golden optical flash bridging chapter cuts (zero hard black blinks)
  let flashAlpha = 0;
  for (let i = 1; i < chapters.length; i++) {
    const boundary = chapters[i].startFrame;
    if (Math.abs(frame - boundary) <= 6) {
      const a = interpolate(frame, [boundary - 6, boundary, boundary + 6], [0, 0.24, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      flashAlpha = Math.max(flashAlpha, a);
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      {/* Mastered EBU R128 (-14 LUFS, TP <= -1.5 dBTP) voice + ducked ambient + synced SFX */}
      <Audio src={staticFile('assets/master_audio.wav')} />

      {/* 6 Dynamic Chapter Sequences tightly locked to measured voiceover frames */}
      {chapters.map((ch) => {
        const dur = Math.max(1, ch.visualEndFrame - ch.startFrame);
        return (
          <Sequence
            key={ch.id}
            from={ch.startFrame}
            durationInFrames={dur}
            name={ch.id}
          >
            {ch.id === 'CH.00' && <SceneCH00 chapter={ch} />}
            {ch.id === 'CH.01' && <SceneCH01 chapter={ch} />}
            {ch.id === 'CH.02' && <SceneCH02 chapter={ch} />}
            {ch.id === 'CH.03' && <SceneCH03 chapter={ch} />}
            {ch.id === 'CH.04' && <SceneCH04 chapter={ch} />}
            {ch.id === 'CH.05' && <SceneCH05 chapter={ch} />}
          </Sequence>
        );
      })}

      {/* Golden optical bridge flash between chapters */}
      {flashAlpha > 0.005 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(245,184,0,${flashAlpha}) 0%, rgba(245,184,0,${flashAlpha * 0.2}) 55%, transparent 80%)`,
            pointerEvents: 'none',
            zIndex: 60,
          }}
        />
      ) : null}

      {/* Persistent Dark Gold Editorial HUD */}
      <HudLayer chapters={chapters} durationInFrames={timeline.durationInFrames} />

      {/* Synced Karaoke Arabic RTL Captions Pill (bottom: 155px) */}
      <CaptionsLayer captions={captions} />

      {/* Layer 5: Global Film Grain + Soft Dark Vignette */}
      <CinemaFinishOverlay />
    </AbsoluteFill>
  );
};
