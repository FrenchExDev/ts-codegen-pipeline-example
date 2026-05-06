import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityValidatorGeneratorFeature } from '../../requirements/features/entity-validator-generator.feature.js';
import { EntityDtoGenerator } from '../../src/generators/30-entity-dto.js';
import { FsmStatesGenerator } from '../../src/generators/40-fsm-states.js';
import { EntityValidatorGenerator } from '../../src/generators/60-entity-validator.js';
import { makeIndustrialSandbox, DEFAULT_INPUT_FILES } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityValidatorGeneratorFeature)
class EntityValidatorGeneratorTests {
  @Verifies<EntityValidatorGeneratorFeature>('entityValidatorEmitsPerEntity')
  async emitsValidatorPerEntity() {
    const sb = makeIndustrialSandbox({
      generators: [
        new EntityDtoGenerator(),
        new FsmStatesGenerator(),
        new EntityValidatorGenerator(),
      ],
    });
    try {
      await runFixpoint(sb.cfg);
      for (const cls of ['User', 'Order', 'Product']) {
        expect(
          fs.existsSync(path.join(sb.outDir, `${cls}.validator.generated.ts`)),
          `missing ${cls}.validator.generated.ts`,
        ).toBe(true);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityValidatorGeneratorFeature>('entityValidatorWarnsOnDanglingLifecycle')
  async warnsOnGhostFsm() {
    // Order references GhostFsm which doesn't exist; OrderFsm.ts is omitted.
    const order = DEFAULT_INPUT_FILES['entities/order.entity.ts']!.replace(
      `lifecycle: 'OrderFsm'`,
      `lifecycle: 'GhostFsm'`,
    ).replace(`stateOf: 'OrderFsm'`, `stateOf: 'GhostFsm'`);
    const sb = makeIndustrialSandbox({
      omitDefaultInputs: true,
      extraSources: {
        'entities/user.entity.ts': DEFAULT_INPUT_FILES['entities/user.entity.ts']!,
        'entities/order.entity.ts': order,
        'entities/product.entity.ts': DEFAULT_INPUT_FILES['entities/product.entity.ts']!,
        'modules/shop.module.ts': DEFAULT_INPUT_FILES['modules/shop.module.ts']!,
      },
      generators: [new EntityDtoGenerator(), new EntityValidatorGenerator()],
    });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const dangling = outcome.diagnostics.filter(
        d => d.code === 'SG-DANGLING-LIFECYCLE' || d.code === 'SG-DANGLING-STATEOF',
      );
      expect(dangling.length).toBeGreaterThan(0);
      expect(dangling.every(d => d.severity !== 'error')).toBe(true);
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityValidatorGeneratorTests };
