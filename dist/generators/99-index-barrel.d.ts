import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 99 — Aggregate every `*.generated.ts` sibling into a single
 * `index.generated.ts` barrel. Lex-sorts last so it sees every prior
 * stage's emissions in the current iteration; will re-emit in iteration
 * 1 to absorb the registry produced by `00-entity.registry`.
 */
export declare class IndexBarrelGenerator implements SourceGenerator {
    readonly id = "99-index.barrel";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=99-index-barrel.d.ts.map