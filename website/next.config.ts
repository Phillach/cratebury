import type { NextConfig } from 'next';

/** The site is only files, so that any host can serve it. `SITE_BASE` is its folder there, such as `/cratebury`. */
const base = process.env.SITE_BASE ?? '';

export default {
  output: 'export',
  basePath: base,
  env: { NEXT_PUBLIC_BASE: base },
  // The repository has other lock files above this folder.
  turbopack: { root: import.meta.dirname },
} satisfies NextConfig;
