import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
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
export declare class EntityDtoGenerator implements SourceGenerator {
    readonly id = "30-entity.dto";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=30-entity-dto.d.ts.map