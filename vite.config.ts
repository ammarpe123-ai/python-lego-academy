/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH lets the GitHub Pages workflow build for /<repo-name>/ while
// local development and root-domain deployments stay at "/".
const configuredBase = process.env.BASE_PATH || '/';
const base = configuredBase.endsWith('/') ? configuredBase : `${configuredBase}/`;

// Optional comma-separated allowlist for tunnelled preview hosts.
const allowedHosts = (process.env.VITE_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  base,
  plugins: [react()],
  server: { allowedHosts },
  preview: { allowedHosts },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
  },
});
