import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 80 — Aggregate every emitted `<Class>.module.generated.ts`
 * (read via virtFS) and emit a single `wiring.generated.ts` carrying the
 * full module graph and a topological order. Detects cycles at codegen
 * time and emits an error-severity `SG-WIRING-CYCLE` diagnostic if any.
 */
export declare class ModuleWiringGenerator implements SourceGenerator {
    readonly id = "80-module.wiring";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=80-module-wiring.d.ts.map