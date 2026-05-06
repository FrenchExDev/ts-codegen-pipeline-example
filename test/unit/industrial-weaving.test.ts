import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { IndustrialWeavingFeature } from '../../requirements/features/industrial-weaving.feature.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(IndustrialWeavingFeature)
class IndustrialWeavingTests {
  @Verifies<IndustrialWeavingFeature>('fixpointReachedInThreeIterations')
  async fixpointConvergesInThree() {
    const sb = makeIndustrialSandbox();
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      expect(outcome.iterations).toBe(3);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<IndustrialWeavingFeature>('allDecoratorFamiliesScannedExhaustively')
  async everyDecoratorFamilyEmitsAtLeastOnce() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const expected = [
        'ShopModule.module.generated.ts',
        'User.repository.generated.ts',
        'Order.repository.generated.ts',
        'Product.repository.generated.ts',
        'User.dto.generated.ts',
        'Order.dto.generated.ts',
        'Product.dto.generated.ts',
        'OrderFsm.states.generated.ts',
        'User.mapper.generated.ts',
        'Order.mapper.generated.ts',
        'Product.mapper.generated.ts',
        'User.validator.generated.ts',
        'Order.validator.generated.ts',
        'Product.validator.generated.ts',
        'OrderFsm.dispatcher.generated.ts',
        'wiring.generated.ts',
        'entity-registry.generated.ts',
        'index.generated.ts',
      ];
      for (const name of expected) {
        expect(fs.existsSync(path.join(sb.outDir, name)), `missing ${name}`).toBe(true);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<IndustrialWeavingFeature>('crossIterHandoffViaBackwardEdge')
  async barrelIncludesRegistryProvingIter1Emission() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const barrel = fs.readFileSync(path.join(sb.outDir, 'index.generated.ts'), 'utf8');
      expect(barrel).toContain(`export * from './entity-registry.generated.js';`);

      const registry = fs.readFileSync(
        path.join(sb.outDir, 'entity-registry.generated.ts'),
        'utf8',
      );
      expect(registry).toContain(`export type EntityKind = 'order' | 'product' | 'user';`);
      expect(registry).toContain(`RepositoryFor`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<IndustrialWeavingFeature>('zeroEmissionWhenInputsEmpty')
  async emptyProjectEmitsNothing() {
    const sb = makeIndustrialSandbox({ omitDefaultInputs: true });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      expect(outcome.iterations).toBe(1);
      expect(outcome.diagnostics).toEqual([]);
      const filesOnDisk = fs.existsSync(sb.outDir) ? fs.readdirSync(sb.outDir) : [];
      expect(filesOnDisk).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }
}

export { IndustrialWeavingTests };
