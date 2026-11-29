import { Config } from '@remotion/cli/config';

// Lossless PNG intermediate pipeline eliminates JPEG mosquito noise & dark-gradient banding
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setConcurrency(6);
