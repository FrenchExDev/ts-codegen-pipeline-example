import {
  withBanner,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanEntities, type ScannedEntity } from './shared/scan-entities.js';

/**
 * Stage 30 — Per `@Entity`, emit `<ClassName>.dto.generated.ts` carrying
 * type-level DTOs built with `DistributiveOmit` + `Branded` + `EntityId<K>`.
 * Pure scan: no virtFS reads, emits at iteration 0.
 *
 * Field selection:
 *   - `<E>CreateInput` omits PK fields (they're branded server-side)
 *   - `<E>UpdateInput` is `Partial<DistributiveOmit<E, pk>>`
 *   - `<E>Output` overrides the PK with `EntityId<kind>`
 */
export class EntityDtoGenerator implements SourceGenerator {
  readonly id = '30-entity.dto';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const diagnostics: Diagnostic[] = [];
    let emittedSomething = false;

    for (const entity of scanEntities(ctx.project)) {
      const body = renderDto(entity);
      const r = ctx.virtFs.addSource({
        relPath: `${entity.className}.dto.generated.ts`,
        contents: withBanner(body, { producerId: this.id }),
        producerId: this.id,
      });
      if (r.newOrChanged) emittedSomething = true;
      if (r.diagnostics) diagnostics.push(...r.diagnostics);
    }

    return { emittedSomething, diagnostics };
  }
}

function renderDto(entity: ScannedEntity): string {
  const { className, args, fields } = entity;
  const kind = args.name;
  const pkFieldNames = fields.filter(f => f.args.pk === true).map(f => f.propertyName);
  const pkUnion = pkFieldNames.length === 0 ? 'never' : pkFieldNames.map(n => `'${n}'`).join(' | ');
  const pkProperty = pkFieldNames[0] ?? 'id';

  return [
    `import type { DistributiveOmit, Branded, EntityId } from '../src/runtime/types.js';`,
    `import type { ${className} } from '${entitySourceImport(entity)}';`,
    ``,
    `export type ${className}Key = EntityId<'${kind}'>;`,
    ``,
    `export type ${className}CreateInput = Branded<`,
    `  DistributiveOmit<${className}, ${pkUnion}>,`,
    `  '${className}CreateInput'`,
    `>;`,
    ``,
    `export type ${className}UpdateInput = Partial<DistributiveOmit<${className}, ${pkUnion}>>;`,
    ``,
    `export type ${className}Output = Omit<${className}, ${pkUnion}> & { readonly ${pkProperty}: ${className}Key };`,
    ``,
  ].join('\n');
}

/** Compute the relative ESM import path from `outDir/<file>.ts` to the
 * entity's source file, posix-normalized and `.ts` → `.js`. */
function entitySourceImport(entity: ScannedEntity): string {
  return `../src/entities/${entity.args.name}.entity.js`;
}
