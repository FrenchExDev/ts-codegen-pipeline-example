import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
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
export declare class EntityRegistryGenerator implements SourceGenerator {
    readonly id = "00-entity.registry";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=00-entity-registry.d.ts.map