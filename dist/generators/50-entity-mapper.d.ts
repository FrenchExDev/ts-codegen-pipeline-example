import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 50 — Per `@Entity`, emit `<ClassName>.mapper.generated.ts` that
 * declares a `<E>Mapper extends Mapper<E, <E>Output>` interface plus a
 * `fromCreateInput` helper. Reads the DTO file from virtFS to confirm
 * the partner exists; skips entities whose DTO has not yet landed
 * (defensive — re-runs on next iteration).
 */
export declare class EntityMapperGenerator implements SourceGenerator {
    readonly id = "50-entity.mapper";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=50-entity-mapper.d.ts.map