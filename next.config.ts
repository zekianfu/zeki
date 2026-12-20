import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',                                   // plain files: nothing to run, so nothing to crash, and any host works
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',  // only for addresses like name.github.io/zeki
  poweredByHeader: false,
  experimental: { inlineCss: true },                  // the first screen needs no second request for its styles
};
export default config;
