import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityRegistryGeneratorFeature } from '../../requirements/features/entity-registry-generator.feature.js';
import { EntityRegistryGenerator } from '../../src/generators/00-entity-registry.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityRegistryGeneratorFeature)
class EntityRegistryGeneratorTests {
  @Verifies<EntityRegistryGeneratorFeature>('entityRegistrySkipsWhenNoRepositoriesPresent')
  async skipsWithoutRepositoryDeps() {
    const sb = makeIndustrialSandbox({ generators: [new EntityRegistryGenerator()] });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const filesOnDisk = fs.existsSync(sb.outDir) ? fs.readdirSync(sb.outDir) : [];
      expect(filesOnDisk.includes('entity-registry.generated.ts')).toBe(false);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityRegistryGeneratorFeature>('entityRegistryEmitsConditionalUnion')
  async conditionalUnionShape() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const reg = fs.readFileSync(path.join(sb.outDir, 'entity-registry.generated.ts'), 'utf8');
      expect(reg).toContain(`export type RepositoryFor<K extends EntityKind> =`);
      expect(reg).toContain(`K extends 'order' ? OrderRepository :`);
      expect(reg).toContain(`export type KeyFor<K extends EntityKind> =`);
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityRegistryGeneratorTests };
