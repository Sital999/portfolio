import type { NextConfig } from "next";
import { STORY_IMAGE_QUALITY, STORY_IMAGE_WIDTHS } from "./src/lib/story-images";

const nextConfig: NextConfig = {
  images: {
    // The scroll story requests screenshots at exact device-pixel widths (src/lib/story-images.ts).
    // Next allows at most 25 entries per list, so the widths are split across both.
    imageSizes: STORY_IMAGE_WIDTHS.slice(0, 24),
    deviceSizes: STORY_IMAGE_WIDTHS.slice(24),
    qualities: [75, STORY_IMAGE_QUALITY],
    // AVIF keeps full colour resolution, which keeps coloured UI text in screenshots crisp
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
