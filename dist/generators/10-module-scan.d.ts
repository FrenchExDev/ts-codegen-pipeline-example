import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 10 — Per `@Module`, emit `<ClassName>.module.generated.ts` carrying
 * a typed manifest with `name`, `version`, `provides[]`, `requires[]` and
 * derived `<Module>ProvidedKinds` / `<Module>RequiredKinds` literal-union
 * types. Pure scan: no virtFS reads, emits at iteration 0.
 */
export declare class ModuleScanGenerator implements SourceGenerator {
    readonly id = "10-module.scan";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=10-module-scan.d.ts.map