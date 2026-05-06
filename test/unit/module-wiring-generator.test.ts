import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { ModuleWiringGeneratorFeature } from '../../requirements/features/module-wiring-generator.feature.js';
import { ModuleScanGenerator } from '../../src/generators/10-module-scan.js';
import { ModuleWiringGenerator } from '../../src/generators/80-module-wiring.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(ModuleWiringGeneratorFeature)
class ModuleWiringGeneratorTests {
  @Verifies<ModuleWiringGeneratorFeature>('moduleWiringEmitsAggregateGraph')
  async wiringFileShape() {
    const sb = makeIndustrialSandbox({
      generators: [new ModuleScanGenerator(), new ModuleWiringGenerator()],
    });
    try {
      await runFixpoint(sb.cfg);
      const w = fs.readFileSync(path.join(sb.outDir, 'wiring.generated.ts'), 'utf8');
      expect(w).toContain(`export const ModuleGraph = {`);
      expect(w).toContain(`shop: ShopModuleManifest`);
      expect(w).toContain(`export type ModuleName = keyof typeof ModuleGraph;`);
      expect(w).toContain(`TopologicalOrder: readonly ModuleName[]`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<ModuleWiringGeneratorFeature>('moduleWiringDetectsCyclesAndAborts')
  async cyclicGraphFails() {
    const sb = makeIndustrialSandbox({
      omitDefaultInputs: true,
      extraSources: {
        'modules/x.module.ts': [
          `import { Module, Requires } from '../attributes.js';`,
          `@Module({ kind: 'module', name: 'x', version: '1.0.0' })`,
          `@Requires({ kind: 'requires', modules: ['y'] })`,
          `export class XModule {}`,
          ``,
        ].join('\n'),
        'modules/y.module.ts': [
          `import { Module, Requires } from '../attributes.js';`,
          `@Module({ kind: 'module', name: 'y', version: '1.0.0' })`,
          `@Requires({ kind: 'requires', modules: ['x'] })`,
          `export class YModule {}`,
          ``,
        ].join('\n'),
      },
      generators: [new ModuleScanGenerator(), new ModuleWiringGenerator()],
    });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(false);
      const cycle = outcome.diagnostics.find(d => d.code === 'SG-WIRING-CYCLE');
      expect(cycle).toBeDefined();
      expect(cycle!.severity).toBe('error');
    } finally {
      sb.cleanup();
    }
  }
}

export { ModuleWiringGeneratorTests };
