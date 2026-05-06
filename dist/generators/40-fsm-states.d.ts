import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 40 — Per `@StateMachine`, emit `<ClassName>.states.generated.ts`
 * carrying the state literal-union, initial / terminal markers, and the
 * transition graph as a discriminated union (`from`, `to`, `via`,
 * `payload`). Includes conditional helpers `<Fsm>EventOf<E>` and
 * `<Fsm>TargetOf<E>` for type-safe dispatch downstream.
 *
 * Pure scan: no virtFS reads, emits at iteration 0.
 */
export declare class FsmStatesGenerator implements SourceGenerator {
    readonly id = "40-fsm.states";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=40-fsm-states.d.ts.map