import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityRepositoryGeneratorFeature } from '../../requirements/features/entity-repository-generator.feature.js';
import { EntityRepositoryGenerator } from '../../src/generators/20-entity-repository.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityRepositoryGeneratorFeature)
class EntityRepositoryGeneratorTests {
  @Verifies<EntityRepositoryGeneratorFeature>('entityRepositoryEmitsPerEntity')
  async emitsRepoPerEntity() {
    const sb = makeIndustrialSandbox({ generators: [new EntityRepositoryGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      for (const cls of ['User', 'Order', 'Product']) {
        expect(fs.existsSync(path.join(sb.outDir, `${cls}.repository.generated.ts`))).toBe(true);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityRepositoryGeneratorFeature>('entityRepositoryImportsKeyFromDto')
  async importsKeyFromDtoSibling() {
    const sb = makeIndustrialSandbox({ generators: [new EntityRepositoryGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      const repo = fs.readFileSync(
        path.join(sb.outDir, 'User.repository.generated.ts'),
        'utf8',
      );
      expect(repo).toContain(`import type { UserKey } from './User.dto.generated.js';`);
      expect(repo).toContain(`extends Repository<User, UserKey>`);
      expect(repo).not.toContain(`export type UserKey`);
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityRepositoryGeneratorTests };
