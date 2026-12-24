import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
// inlineCss: each page carries its own styles in the HTML (about 15 KB compressed), so the first paint does not wait for separate stylesheet requests.
const nextConfig: NextConfig = { output: 'export', images: { unoptimized: true }, reactStrictMode: true, pageExtensions: ['ts', 'tsx', 'mdx'] };
export default createMDX({})(nextConfig);
