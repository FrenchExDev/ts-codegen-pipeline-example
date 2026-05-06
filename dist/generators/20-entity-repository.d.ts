import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 20 — Per `@Entity`, emit `<ClassName>.repository.generated.ts`
 * containing a branded `EntityId<K>` alias and a typed `Repository<E, Id>`
 * interface. Pure scan: no virtFS reads; emits at iteration 0.
 */
export declare class EntityRepositoryGenerator implements SourceGenerator {
    readonly id = "20-entity.repository";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=20-entity-repository.d.ts.map