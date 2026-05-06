import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { EntityScaffoldingFeature } from '../../requirements/features/entity-scaffolding.feature.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(EntityScaffoldingFeature)
class EntityScaffoldingTests {
  @Verifies<EntityScaffoldingFeature>('repositoryShapeMatchesEntityFields')
  async repositoryShapeForUser() {
    const sb = makeIndustrialSandbox();
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.diagnostics).toEqual([]);
      expect(outcome.ok).toBe(true);

      const repoFile = path.join(sb.outDir, 'User.repository.generated.ts');
      expect(fs.existsSync(repoFile)).toBe(true);
      const contents = fs.readFileSync(repoFile, 'utf8');
      expect(contents).toContain(
        `import type { UserKey } from './User.dto.generated.js';`,
      );
      expect(contents).toContain(
        `export interface UserRepository extends Repository<User, UserKey>`,
      );

      const dtoContents = fs.readFileSync(
        path.join(sb.outDir, 'User.dto.generated.ts'),
        'utf8',
      );
      expect(dtoContents).toContain(`export type UserKey = EntityId<'user'>;`);

      // Every @Entity must have its full quadruple (Repo + DTO + Mapper + Validator).
      for (const cls of ['User', 'Order', 'Product']) {
        for (const suffix of ['repository', 'dto', 'mapper', 'validator']) {
          const f = path.join(sb.outDir, `${cls}.${suffix}.generated.ts`);
          expect(fs.existsSync(f), `missing ${path.basename(f)}`).toBe(true);
        }
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityScaffoldingFeature>('dtoUsesDistributiveOmitAndBranded')
  async dtoTypeLevelConstructs() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const dtoContents = fs.readFileSync(
        path.join(sb.outDir, 'User.dto.generated.ts'),
        'utf8',
      );
      expect(dtoContents).toContain(`DistributiveOmit<User, 'id'>`);
      expect(dtoContents).toContain(`Branded<`);
      expect(dtoContents).toContain(`UserCreateInput`);
      expect(dtoContents).toContain(`UserUpdateInput`);
      expect(dtoContents).toContain(`UserOutput`);
      expect(dtoContents).toContain(`UserKey`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityScaffoldingFeature>('mapperRoundTripsEntity')
  async mapperReferencesDtoAndEntity() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const mapper = fs.readFileSync(
        path.join(sb.outDir, 'Order.mapper.generated.ts'),
        'utf8',
      );
      expect(mapper).toContain(`OrderMapper extends Mapper<Order, OrderOutput>`);
      expect(mapper).toContain(`fromCreateInput(input: OrderCreateInput): Order`);
      expect(mapper).toContain(`from './Order.dto.generated.js'`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<EntityScaffoldingFeature>('validatorEnforcesPkAndUnique')
  async validatorBrandsAndStateNarrows() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const validator = fs.readFileSync(
        path.join(sb.outDir, 'Order.validator.generated.ts'),
        'utf8',
      );
      expect(validator).toContain(`readonly id: EntityId<'order'>`);
      expect(validator).toContain(`readonly userId: EntityId<'user'>`);
      expect(validator).toContain(`readonly status: OrderState`);
      expect(validator).toContain(`from './OrderFsm.states.generated.js'`);
    } finally {
      sb.cleanup();
    }
  }
}

export { EntityScaffoldingTests };
