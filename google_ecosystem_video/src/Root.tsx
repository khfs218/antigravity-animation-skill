import React from 'react';
import { Composition } from 'remotion';
import timelineData from './data/timeline.json';
import './fonts';
import { MainComp } from './MainComp';
import { TimelineData } from './types';

const timeline = timelineData as TimelineData;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainComp"
      component={MainComp}
      durationInFrames={timeline.durationInFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
