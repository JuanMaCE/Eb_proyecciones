import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  // Raíz del monorepo, para que la imagen incluya las dependencias de pnpm.
  outputFileTracingRoot: path.join(__dirname, '../..'),
};

export default config;
