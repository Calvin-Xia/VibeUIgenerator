const path = require('path');
const staticBuild = process.env.npm_lifecycle_event === 'cf:build';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: staticBuild ? 'export' : 'standalone',
  distDir: staticBuild ? '.output' : '.next',
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['shiki'],
  outputFileTracingRoot: path.resolve(__dirname)
};

module.exports = nextConfig;
