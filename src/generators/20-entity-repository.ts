import {
  withBanner,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanEntities, type ScannedEntity } from './shared/scan-entities.js';

/**
 * Stage 20 — Per `@Entity`, emit `<ClassName>.repository.generated.ts`
 * containing a branded `EntityId<K>` alias and a typed `Repository<E, Id>`
 * interface. Pure scan: no virtFS reads; emits at iteration 0.
 */
export class EntityRepositoryGenerator implements SourceGenerator {
  readonly id = '20-entity.repository';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const diagnostics: Diagnostic[] = [];
    let emittedSomething = false;

    for (const entity of scanEntities(ctx.project)) {
      const body = renderRepository(entity);
      const r = ctx.virtFs.addSource({
        relPath: `${entity.className}.repository.generated.ts`,
        contents: withBanner(body, { producerId: this.id }),
        producerId: this.id,
      });
      if (r.newOrChanged) emittedSomething = true;
      if (r.diagnostics) diagnostics.push(...r.diagnostics);
    }

    return { emittedSomething, diagnostics };
  }
}

function renderRepository(entity: ScannedEntity): string {
  const { className, args } = entity;
  const kind = args.name;
  const lines = [
    `import type { Repository } from '../src/runtime/types.js';`,
    `import type { ${className} } from '../src/entities/${kind}.entity.js';`,
    `import type { ${className}Key } from './${className}.dto.generated.js';`,
    ``,
    `export interface ${className}Repository extends Repository<${className}, ${className}Key> {}`,
    ``,
  ];
  return lines.join('\n');
}
