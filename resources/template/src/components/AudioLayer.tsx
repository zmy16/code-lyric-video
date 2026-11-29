import React from 'react';
import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';

export interface AudioMetrics {
  /** Temporally smoothed low-end bass envelope (0..1) — zero 60Hz jitter */
  bass: number;
  /** Temporally smoothed mid/vocal presence envelope (0..1) */
  vocal: number;
  /** Temporally smoothed 7-band equalizer bars (0..1) */
  bars: number[];
}

interface AudioReactiveSceneProps {
  audioFile: string;
  audioStartSec: number;
  muteAudio: boolean;
  audioVolume: number;
  children: (metrics: AudioMetrics) => React.ReactNode;
}

const RealAudioWrapper: React.FC<{
  audioFile: string;
  audioStartSec: number;
  audioVolume: number;
  children: (metrics: AudioMetrics) => React.ReactNode;
}> = ({ audioFile, audioStartSec, audioVolume, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const src = staticFile(audioFile);
  const audioData = useAudioData(src);
  const startFromFrame = Math.max(0, Math.round(audioStartSec * fps));

  let metrics: AudioMetrics = {
    bass: 0.14,
    vocal: 0.14,
    bars: [0.2, 0.35, 0.48, 0.4, 0.3, 0.24, 0.16],
  };

  if (audioData) {
    // 9-frame Gaussian temporal smoothing kernel eliminates raw per-frame FFT strobing/jitter
    const offsets = [-6, -4, -2, -1, 0, 1, 2, 4, 6];
    const weights = [0.04, 0.09, 0.14, 0.17, 0.22, 0.17, 0.14, 0.09, 0.04];
    let wSum = 0;
    let bassAcc = 0;
    let vocalAcc = 0;
    const barAcc = [0, 0, 0, 0, 0, 0, 0];

    for (let k = 0; k < offsets.length; k++) {
      const sampleFrame = Math.max(0, frame + startFromFrame + offsets[k]);
      const spec = visualizeAudio({
        fps,
        frame: sampleFrame,
        audioData,
        numberOfSamples: 32,
      });
      const w = weights[k];
      bassAcc += Math.min(1, ((spec[0] + spec[1] + spec[2]) / 3) * 2.2) * w;
      vocalAcc += Math.min(1, ((spec[4] + spec[5] + spec[6] + spec[7]) / 4) * 2.9) * w;
      barAcc[0] += Math.min(1, spec[0] * 2.1) * w;
      barAcc[1] += Math.min(1, spec[2] * 2.5) * w;
      barAcc[2] += Math.min(1, spec[4] * 2.9) * w;
      barAcc[3] += Math.min(1, spec[6] * 3.3) * w;
      barAcc[4] += Math.min(1, spec[9] * 3.7) * w;
      barAcc[5] += Math.min(1, spec[13] * 4.1) * w;
      barAcc[6] += Math.min(1, spec[18] * 4.5) * w;
      wSum += w;
    }

    metrics = {
      bass: bassAcc / wSum,
      vocal: vocalAcc / wSum,
      bars: barAcc.map((v) => v / wSum),
    };
  }

  const fadeInFrames = Math.round(0.7 * fps);
  const fadeOutFrames = Math.round(1.5 * fps);

  return (
    <>
      <Audio
        src={src}
        startFrom={startFromFrame}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, fadeInFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fadeOut = interpolate(
            f,
            [durationInFrames - fadeOutFrames, durationInFrames],
            [1, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          return audioVolume * fadeIn * fadeOut;
        }}
      />
      {children(metrics)}
    </>
  );
};

const FallbackPulseWrapper: React.FC<{
  children: (metrics: AudioMetrics) => React.ReactNode;
}> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bass = (0.3 + 0.3 * Math.sin(t * 2.1)) * 0.55;
  const vocal = (0.35 + 0.3 * Math.sin(t * 1.7 + 0.8)) * 0.55;
  const bars = Array.from({ length: 7 }, (_, i) => {
    const wave = 0.28 + 0.45 * Math.abs(Math.sin(t * (2.0 + i * 0.4) + i * 0.9));
    return Math.min(1, wave * (0.7 + bass * 0.6));
  });
  return <>{children({ bass, vocal, bars })}</>;
};

export const AudioReactiveScene: React.FC<AudioReactiveSceneProps> = ({
  audioFile,
  audioStartSec,
  muteAudio,
  audioVolume,
  children,
}) => {
  const trimmed = audioFile.trim();
  if (trimmed.length > 0 && !muteAudio) {
    return (
      <RealAudioWrapper
        audioFile={trimmed}
        audioStartSec={audioStartSec}
        audioVolume={audioVolume}
      >
        {children}
      </RealAudioWrapper>
    );
  }
  return <FallbackPulseWrapper>{children}</FallbackPulseWrapper>;
};
