import React from 'react';
import { Composition } from 'remotion';
import { CodeLyricVideo } from './CodeLyricVideo';
import { STYLE_PRESETS } from './presets';
import { CodeLyricPropsSchema } from './schema';
import { ALT_SONG, MAIN_SONG } from './song';
import { StylePresetId } from './types';

const FPS = 60;
const WIDTH = 1080;
const HEIGHT = 1920;

const MAIN_STYLE: StylePresetId = MAIN_SONG.defaultStylePreset ?? 'midnight-velvet';
const ALT_STYLE: StylePresetId = ALT_SONG.defaultStylePreset ?? 'noir-zen';

const mainP = STYLE_PRESETS[MAIN_STYLE];
const altP = STYLE_PRESETS[ALT_STYLE];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainComposition"
        component={CodeLyricVideo}
        durationInFrames={Math.round(MAIN_SONG.durationSec * FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        schema={CodeLyricPropsSchema}
        defaultProps={{
          compositionKey: 'main',
          stylePreset: MAIN_STYLE,
          usePresetVisuals: true,
          language: MAIN_SONG.defaultLanguage,
          theme: mainP.theme,
          editorStyle: mainP.editorStyle,
          panelMode: mainP.panelMode,
          surfaceFx: mainP.surfaceFx,
          cameraStyle: mainP.cameraStyle,
          showMinimap: mainP.showMinimap,
          showStatusBar: mainP.showStatusBar,
          showGitGutter: mainP.showGitGutter,
          username: 'dev',
          fileName: MAIN_SONG.defaultFileName,
          secondaryTab: MAIN_SONG.defaultSecondaryTab,
          songCredit: '',
          audioFile: '',
          audioStartSec: MAIN_SONG.defaultAudioStartSec,
          timingOffsetSec: 0,
          muteAudio: false,
          audioVolume: 0.95,
          glowIntensity: mainP.glowIntensity,
          reflectionOpacity: mainP.reflectionOpacity,
          cameraTilt: mainP.cameraTilt,
          dofStrength: mainP.dofStrength,
          chromaticBoost: mainP.chromaticBoost,
          showSubtitles: false,
          clockBadge: '02:22',
        }}
      />

      <Composition
        id="AltComposition"
        component={CodeLyricVideo}
        durationInFrames={Math.round(ALT_SONG.durationSec * FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        schema={CodeLyricPropsSchema}
        defaultProps={{
          compositionKey: 'alt',
          stylePreset: ALT_STYLE,
          usePresetVisuals: true,
          language: ALT_SONG.defaultLanguage,
          theme: altP.theme,
          editorStyle: altP.editorStyle,
          panelMode: altP.panelMode,
          surfaceFx: altP.surfaceFx,
          cameraStyle: altP.cameraStyle,
          showMinimap: altP.showMinimap,
          showStatusBar: altP.showStatusBar,
          showGitGutter: altP.showGitGutter,
          username: 'dev',
          fileName: ALT_SONG.defaultFileName,
          secondaryTab: ALT_SONG.defaultSecondaryTab,
          songCredit: '',
          audioFile: '',
          audioStartSec: ALT_SONG.defaultAudioStartSec,
          timingOffsetSec: 0,
          muteAudio: false,
          audioVolume: 0.95,
          glowIntensity: altP.glowIntensity,
          reflectionOpacity: altP.reflectionOpacity,
          cameraTilt: altP.cameraTilt,
          dofStrength: altP.dofStrength,
          chromaticBoost: altP.chromaticBoost,
          showSubtitles: false,
          clockBadge: '02:22',
        }}
      />
    </>
  );
};
