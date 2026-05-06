import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 60 — Per `@Entity`, emit `<ClassName>.validator.generated.ts`
 * carrying a typed `<E>Validated` shape and a `<E>Validator extends
 * Validator<<E>Validated>` interface. Fields marked `stateOf: '<Fsm>'`
 * are narrowed to the FSM's `<Prefix>State` literal-union by importing
 * from the FSM states file (read from virtFS — skipped until present).
 *
 * Dangling references — `@Entity({lifecycle:'X'})` or `@Field({stateOf:'X'})`
 * pointing to no FSM in the project — surface as `SG-DANGLING-LIFECYCLE` /
 * `SG-DANGLING-STATEOF` info-severity diagnostics. The dangling fields fall
 * back to the plain field type; the run keeps going.
 */
export declare class EntityValidatorGenerator implements SourceGenerator {
    readonly id = "60-entity.validator";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=60-entity-validator.d.ts.map