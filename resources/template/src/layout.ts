/**
 * Native 2x Retina DOM rasterization multiplier.
 * Building the IDE DOM at 2x native pixels (60px font, 2760px stage) and scaling down
 * via camera transform ensures Chromium NEVER upscales a blurry 1x texture during macro close-ups,
 * delivering razor-sharp 4K-feel typography with zero subpixel shimmer.
 */
export const R = 2;

export const STAGE_WIDTH_1X = 1380;
export const CHROME_HEIGHT_1X = 138;
export const CODE_TOP_PADDING_1X = 34;

export const FONT_SIZE_1X = 30;
export const CHAR_WIDTH_1X = FONT_SIZE_1X * 0.6; // JetBrains Mono exact advance (18.0px @ 1x, 36.0px @ 2x)
export const LINE_HEIGHT_1X = 82;
export const GUTTER_WIDTH_1X = 96;
