import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { IndexBarrelGeneratorFeature } from '../../requirements/features/index-barrel-generator.feature';
import { IndexBarrelGenerator } from '../../src/generators/99-index-barrel';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(IndexBarrelGeneratorFeature)
class IndexBarrelGeneratorTests {
  @Verifies<IndexBarrelGeneratorFeature>('indexBarrelReExportsSiblingsAlphabetically')
  async barrelExportsAreSortedAlphabetically() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const barrel = fs.readFileSync(path.join(sb.outDir, 'index.generated.ts'), 'utf8');
      const exportLines = barrel
        .split('\n')
        .filter(l => l.startsWith('export * from'))
        .map(l => l.replace(/^export \* from '\.\//, '').replace(/\.js';$/, ''));
      const sortedCopy = [...exportLines].sort();
      expect(exportLines).toEqual(sortedCopy);
      expect(exportLines.length).toBeGreaterThan(0);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<IndexBarrelGeneratorFeature>('indexBarrelExcludesSelfReference')
  async barrelDoesNotReExportItself() {
    expect(new IndexBarrelGenerator().id).toBe('99-index.barrel');
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const barrel = fs.readFileSync(path.join(sb.outDir, 'index.generated.ts'), 'utf8');
      expect(barrel).not.toContain(`export * from './index.generated.js';`);
    } finally {
      sb.cleanup();
    }
  }
}

export { IndexBarrelGeneratorTests };
