import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityMapperGeneratorFeature } from '../../requirements/features/entity-mapper-generator.feature.js';
import { EntityMapperGenerator } from '../../src/generators/50-entity-mapper.js';
import { EntityDtoGenerator } from '../../src/generators/30-entity-dto.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityMapperGeneratorFeature)
class EntityMapperGeneratorTests {
  @Verifies<EntityMapperGeneratorFeature>('entityMapperSkipsWhenDtoMissing')
  async skipsWithoutDto() {
    // Mapper alone: no DTO present → must not emit, must not crash.
    const sb = makeIndustrialSandbox({ generators: [new EntityMapperGenerator()] });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const filesOnDisk = fs.existsSync(sb.outDir) ? fs.readdirSync(sb.outDir) : [];
      expect(filesOnDisk.filter(f => f.endsWith('.mapper.generated.ts'))).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityMapperGeneratorFeature>('entityMapperEmitsPerEntity')
  async emitsMapperWhenDtoIsPresent() {
    const sb = makeIndustrialSandbox({
      generators: [new EntityDtoGenerator(), new EntityMapperGenerator()],
    });
    try {
      await runFixpoint(sb.cfg);
      for (const cls of ['User', 'Order', 'Product']) {
        const file = path.join(sb.outDir, `${cls}.mapper.generated.ts`);
        expect(fs.existsSync(file)).toBe(true);
        const c = fs.readFileSync(file, 'utf8');
        expect(c).toContain(`fromCreateInput(input: ${cls}CreateInput): ${cls};`);
      }
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityMapperGeneratorTests };
