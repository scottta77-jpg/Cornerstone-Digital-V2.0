import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the Next.js development badge/menu off every page.
  devIndicators: false,
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 192, 256, 320, 384, 448, 512],
    qualities: [75, 80, 85],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(media|approach|intro|platforms|tech|about|brand|contact|cursor|hero|services|team|simpleicons)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
