import {
  withBanner,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanEntities, type ScannedEntity } from './shared/scan-entities.js';

/**
 * Stage 00 — Backward edge of the pipeline. Scans the project for entities
 * AND for the `<Class>.repository.generated.ts` artefacts already emitted
 * downstream. Because stage `00-` lex-sorts before `20-entity.repository`,
 * iteration 0 sees no repositories yet and emits nothing; iteration 1 sees
 * the repositories committed in iteration 0 and emits the registry. This
 * forces a genuine multi-iteration fixpoint.
 *
 * Output: `entity-registry.generated.ts` — typed `EntityKind` literal-union
 * plus `RepositoryFor<K>` and `KeyFor<K>` conditional-type accessors.
 */
export class EntityRegistryGenerator implements SourceGenerator {
  readonly id = '00-entity.registry';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const allEntities = scanEntities(ctx.project);
    const ready = allEntities.filter(e =>
      ctx.virtFs.has(`${e.className}.repository.generated.ts`),
    );
    if (ready.length === 0) {
      return { emittedSomething: false, diagnostics: [] };
    }

    const body = renderRegistry(ready);
    const r = ctx.virtFs.addSource({
      relPath: 'entity-registry.generated.ts',
      contents: withBanner(body, { producerId: this.id }),
      producerId: this.id,
    });
    return {
      emittedSomething: r.newOrChanged,
      diagnostics: r.diagnostics ?? [],
    };
  }
}

function renderRegistry(entities: readonly ScannedEntity[]): string {
  const importLines: string[] = [];
  for (const e of entities) {
    importLines.push(
      `import type { ${e.className}Repository } from './${e.className}.repository.generated.js';`,
    );
    importLines.push(
      `import type { ${e.className}Key } from './${e.className}.dto.generated.js';`,
    );
  }
  const kindLiterals = entities.map(e => `'${e.args.name}'`).join(' | ');
  const kindArrayLiteral = entities.map(e => `'${e.args.name}'`).join(', ');

  const repoConditional = entities
    .map(e => `  K extends '${e.args.name}' ? ${e.className}Repository :`)
    .join('\n');
  const keyConditional = entities
    .map(e => `  K extends '${e.args.name}' ? ${e.className}Key :`)
    .join('\n');

  return [
    ...importLines,
    ``,
    `export type EntityKind = ${kindLiterals};`,
    ``,
    `export const ENTITY_KINDS: readonly EntityKind[] = [${kindArrayLiteral}] as const;`,
    ``,
    `export type RepositoryFor<K extends EntityKind> =`,
    repoConditional,
    `  never;`,
    ``,
    `export type KeyFor<K extends EntityKind> =`,
    keyConditional,
    `  never;`,
    ``,
  ].join('\n');
}
