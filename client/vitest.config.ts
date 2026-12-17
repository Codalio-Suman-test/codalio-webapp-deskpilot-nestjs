import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}', 'src/**/*.spec.{ts,tsx}'],
    // Demo presets are off by default; the tests exercise them.
    env: { VITE_DEMO_LOGINS: 'true', VITE_DEMO_PASSWORD: 'password123' },
  },
});
