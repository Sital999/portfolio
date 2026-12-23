/**
 * Screenshot sizes for the scroll story. The story asks Next's image optimizer for each
 * screenshot at exactly the device-pixel width it is drawn at, so a resting screenshot is
 * painted 1:1 instead of being resampled by the browser (which softens UI text noticeably).
 *
 * Next caps images.deviceSizes and images.imageSizes at 25 entries each, so these 49 widths
 * are split across both lists in next.config.ts. Steps of 28px keep the window within a few
 * percent of its intended size when it snaps to an available width.
 */
export const STORY_IMAGE_WIDTHS: readonly number[] = Array.from({ length: 49 }, (_, i) => 560 + i * 28);

export const STORY_IMAGE_QUALITY = 95;

export const storyImageUrl = (src: string, width: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${STORY_IMAGE_QUALITY}`;

/**
 * Pick the image width for something drawn `wantDevicePx` device pixels wide.
 * exact: the drawn size should shrink to `width` so the image maps 1:1 to device pixels.
 * Not exact when that would shrink it by more than `maxShrink` (the source is too small);
 * then `width` is the most detailed version available and the browser scales it up.
 */
export function fitImageWidth(wantDevicePx: number, sourceWidth: number, maxShrink = 1.12) {
  const usable = STORY_IMAGE_WIDTHS.filter((w) => w <= sourceWidth);
  const largest = usable[usable.length - 1] ?? STORY_IMAGE_WIDTHS[0];
  const fitting = usable.filter((w) => w <= wantDevicePx);
  const width = fitting[fitting.length - 1] ?? STORY_IMAGE_WIDTHS[0];
  if (width * maxShrink >= wantDevicePx) return { width, exact: true };
  return { width: largest, exact: false };
}
