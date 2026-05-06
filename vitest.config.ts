import { defineConfig } from 'vitest/config';

const runId = process.env.TEST_RUN_ID || new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const runDir = `./test-results/${runId}`;

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['test/unit/**/*.test.ts'],
    pool: 'threads',
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/index.ts',
        // Decorated input classes (User/Order/Product/OrderFsm/ShopModule) —
        // pure declarations consumed by AST scan, never executed at runtime.
        'src/entities/**',
        'src/fsm/**',
        'src/modules/**',
        'src/attributes.ts',
        'src/runtime/**',
      ],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: `${runDir}/coverage`,
      // Demo package — generators have defensive paths (early-return on
      // missing virtFS deps) not exercised by every test path. Acceptance
      // is end-to-end disk verification + the 22 ACs, not micro-coverage.
      thresholds: { lines: 85, branches: 55, functions: 90, statements: 80 },
    },
  },
});
