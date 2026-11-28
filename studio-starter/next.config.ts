import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Linting is not part of the starter's gates; keep builds independent of ESLint.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
