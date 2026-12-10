import { Config } from '@remotion/cli/config';

// Fast high-quality JPEG intermediate (q=96) cuts Chromium frame capture overhead by 2-3x on low-end PCs.
// Pass `--image-format=png` (or `--quality` in render.mjs) for 100% lossless PNG pipeline.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
