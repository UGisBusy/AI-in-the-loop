import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-Overlay aus: die Templates sind Vollbild-Präsentationen, das Badge
  // verdeckt sonst Slide-Inhalte (z.B. die Team-Leiste unten links).
  devIndicators: false,
};

export default nextConfig;
