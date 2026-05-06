import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { ModuleScanGeneratorFeature } from '../../requirements/features/module-scan-generator.feature.js';
import { ModuleScanGenerator } from '../../src/generators/10-module-scan.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(ModuleScanGeneratorFeature)
class ModuleScanGeneratorTests {
  @Verifies<ModuleScanGeneratorFeature>('moduleScanEmitsPerModuleManifest')
  async emitsManifestPerModule() {
    const sb = makeIndustrialSandbox({ generators: [new ModuleScanGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      expect(fs.existsSync(path.join(sb.outDir, 'ShopModule.module.generated.ts'))).toBe(true);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<ModuleScanGeneratorFeature>('moduleScanLiteralTupleShape')
  async manifestUsesAsConstTuples() {
    const sb = makeIndustrialSandbox({ generators: [new ModuleScanGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      const m = fs.readFileSync(path.join(sb.outDir, 'ShopModule.module.generated.ts'), 'utf8');
      expect(m).toContain(`provides: ['Order', 'Product', 'User'] as const`);
      expect(m).toContain(`requires: ['Notification'] as const`);
      expect(m).toContain(`export type ShopModuleProvidedKinds = typeof ShopModuleManifest.provides[number];`);
    } finally {
      sb.cleanup();
    }
  }
}

export { ModuleScanGeneratorTests };
