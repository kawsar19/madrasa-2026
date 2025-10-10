import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: {
    buildActivity: false, // Hides the build activity indicator (turbo logo)
    buildActivityPosition: 'bottom-right',
  },
};

export default nextConfig;
