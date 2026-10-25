import type { NextConfig } from 'next';

// Set only by the GitHub Pages build; local dev keeps serving from "/"
const basePath = process.env.PAGES_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets phones on the same Wi-Fi load dev assets/HMR via the LAN IP
  allowedDevOrigins: ['10.127.173.247'],
  ...(basePath && {
    output: 'export',
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
export default nextConfig;
