import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityDtoGeneratorFeature } from '../../requirements/features/entity-dto-generator.feature.js';
import { EntityDtoGenerator } from '../../src/generators/30-entity-dto.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityDtoGeneratorFeature)
class EntityDtoGeneratorTests {
  @Verifies<EntityDtoGeneratorFeature>('entityDtoEmitsPerEntity')
  async emitsDtoPerEntity() {
    const sb = makeIndustrialSandbox({ generators: [new EntityDtoGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      for (const cls of ['User', 'Order', 'Product']) {
        expect(fs.existsSync(path.join(sb.outDir, `${cls}.dto.generated.ts`))).toBe(true);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityDtoGeneratorFeature>('entityDtoUsesDistributiveOmitForCreateInput')
  async createInputUsesDistributiveOmit() {
    const sb = makeIndustrialSandbox({ generators: [new EntityDtoGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      const dto = fs.readFileSync(path.join(sb.outDir, 'User.dto.generated.ts'), 'utf8');
      expect(dto).toContain(`Branded<`);
      expect(dto).toContain(`DistributiveOmit<User, 'id'>`);
      expect(dto).toContain(`'UserCreateInput'`);
      expect(dto).toContain(`export type UserKey = EntityId<'user'>;`);
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityDtoGeneratorTests };
