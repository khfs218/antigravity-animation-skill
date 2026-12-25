export interface SentenceTiming {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
  durationMs: number;
  startFrame: number;
  endFrame: number;
  wordCount: number;
}

export interface ChapterTiming {
  id: string;
  hudLabel: string;
  title: string;
  startMs: number;
  endMs: number;
  visualEndMs: number;
  startFrame: number;
  endFrame: number;
  visualEndFrame: number;
  sentences: SentenceTiming[];
}

export interface TimelineData {
  fps: number;
  width: number;
  height: number;
  voiceDurationMs: number;
  voiceFrames: number;
  outroPadFrames: number;
  durationInFrames: number;
  durationSec: number;
  voiceModel: string;
  voiceName: string;
  chapters: ChapterTiming[];
}

export interface CaptionWord {
  word: string;
  startMs: number;
  endMs: number;
}

export interface CaptionChunk {
  chapterId: string;
  sentenceId: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

export interface CaptionsData {
  fps: number;
  chunkCount: number;
  chunks: CaptionChunk[];
}
