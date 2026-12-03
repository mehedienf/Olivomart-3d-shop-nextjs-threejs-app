import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['three', '@3dshop/shared'],
  reactStrictMode: true,
};

export default nextConfig;
