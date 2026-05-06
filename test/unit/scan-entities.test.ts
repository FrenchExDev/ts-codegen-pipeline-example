import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { ScanEntitiesFeature } from '../../requirements/features/scan-entities.feature.js';
import { scanEntities } from '../../src/generators/shared/scan-entities.js';
import { makeInMemoryProject, ATTRIBUTES_INLINE } from '../helpers/in-memory-project.js';

@FeatureTest(ScanEntitiesFeature)
class ScanEntitiesTests {
  @Verifies<ScanEntitiesFeature>('returnsEntitiesSortedByClassName')
  async sortsByClassName() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/zebra.entity.ts': [
        `import { Entity, Field } from './attributes.js';`,
        `@Entity({ kind: 'entity', name: 'zebra', table: 't1', module: 'm' })`,
        `export class Zebra { @Field({ kind: 'field', name: 'id', type: 'string', pk: true }) id!: string; }`,
      ].join('\n'),
      'src/alpha.entity.ts': [
        `import { Entity, Field } from './attributes.js';`,
        `@Entity({ kind: 'entity', name: 'alpha', table: 't2', module: 'm' })`,
        `export class Alpha { @Field({ kind: 'field', name: 'id', type: 'string', pk: true }) id!: string; }`,
      ].join('\n'),
    });
    const entities = scanEntities(project);
    expect(entities.map(e => e.className)).toEqual(['Alpha', 'Zebra']);
  }

  @Verifies<ScanEntitiesFeature>('groupsFieldDecoratorsToOwnerEntity')
  async fieldsGroupedToOwner() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/x.entity.ts': [
        `import { Entity, Field } from './attributes.js';`,
        `@Entity({ kind: 'entity', name: 'x', table: 't', module: 'm' })`,
        `export class X {`,
        `  @Field({ kind: 'field', name: 'a', type: 'string', pk: true }) a!: string;`,
        `  @Field({ kind: 'field', name: 'b', type: 'number' }) b!: number;`,
        `}`,
        `@Entity({ kind: 'entity', name: 'y', table: 't', module: 'm' })`,
        `export class Y {`,
        `  @Field({ kind: 'field', name: 'c', type: 'date' }) c!: Date;`,
        `}`,
      ].join('\n'),
    });
    const entities = scanEntities(project);
    const x = entities.find(e => e.className === 'X')!;
    const y = entities.find(e => e.className === 'Y')!;
    expect(x.fields.map(f => f.propertyName)).toEqual(['a', 'b']);
    expect(y.fields.map(f => f.propertyName)).toEqual(['c']);
  }

  @Verifies<ScanEntitiesFeature>('rejectsNonEntityKindHits')
  async rejectsBadKind() {
    // The in-memory string does not pass through tsc — we use a kind that
    // would fail the literal-type check, but ts-morph only walks AST text.
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/wrong.ts': [
        `import { Entity } from './attributes.js';`,
        `@Entity({ kind: 'something-else', name: 'x', table: 't', module: 'm' })`,
        `export class WrongOne {}`,
      ].join('\n'),
    });
    const entities = scanEntities(project);
    expect(entities).toEqual([]);
  }

  @Verifies<ScanEntitiesFeature>('returnsEmptyArrayOnEmptyProject')
  async emptyProjectReturnsEmpty() {
    const project = makeInMemoryProject({
      'src/empty.ts': `export const NOTHING = 1;\n`,
    });
    const entities = scanEntities(project);
    expect(entities).toEqual([]);
  }
}

export { ScanEntitiesTests };
