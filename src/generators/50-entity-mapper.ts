import {
  withBanner,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanEntities, type ScannedEntity } from './shared/scan-entities.js';

/**
 * Stage 50 — Per `@Entity`, emit `<ClassName>.mapper.generated.ts` that
 * declares a `<E>Mapper extends Mapper<E, <E>Output>` interface plus a
 * `fromCreateInput` helper. Reads the DTO file from virtFS to confirm
 * the partner exists; skips entities whose DTO has not yet landed
 * (defensive — re-runs on next iteration).
 */
export class EntityMapperGenerator implements SourceGenerator {
  readonly id = '50-entity.mapper';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const diagnostics: Diagnostic[] = [];
    let emittedSomething = false;

    for (const entity of scanEntities(ctx.project)) {
      const dtoRel = `${entity.className}.dto.generated.ts`;
      if (!ctx.virtFs.has(dtoRel)) continue;

      const body = renderMapper(entity);
      const r = ctx.virtFs.addSource({
        relPath: `${entity.className}.mapper.generated.ts`,
        contents: withBanner(body, { producerId: this.id }),
        producerId: this.id,
      });
      if (r.newOrChanged) emittedSomething = true;
      if (r.diagnostics) diagnostics.push(...r.diagnostics);
    }

    return { emittedSomething, diagnostics };
  }
}

function renderMapper(entity: ScannedEntity): string {
  const { className } = entity;
  const entityRel = `../src/entities/${entity.args.name}.entity.js`;

  return [
    `import type { Mapper } from '../src/runtime/types.js';`,
    `import type { ${className} } from '${entityRel}';`,
    `import type { ${className}Output, ${className}CreateInput } from './${className}.dto.generated.js';`,
    ``,
    `export interface ${className}Mapper extends Mapper<${className}, ${className}Output> {`,
    `  fromCreateInput(input: ${className}CreateInput): ${className};`,
    `}`,
    ``,
  ].join('\n');
}
