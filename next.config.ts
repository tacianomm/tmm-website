import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
const nextConfig: NextConfig = { output: 'export', images: { unoptimized: true }, reactStrictMode: true, pageExtensions: ['ts', 'tsx', 'mdx'] };
export default createMDX({})(nextConfig);
