import { defineConfig } from 'vitest/config';

// Set the schema engine log filter before Vitest starts its Windows workers.
if (process.platform === 'win32') {
  process.env.RUST_LOG ||= 'info';
}

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    pool: 'threads',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
    },
  },
});
