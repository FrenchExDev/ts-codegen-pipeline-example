import { type GenerationContext, type GenerationResult, type SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 70 — Per `@StateMachine`, emit `<ClassName>.dispatcher.generated.ts`
 * carrying a type-safe `dispatch<Prefix><E>(state, event, payload)` function.
 * Reads the partner `<ClassName>.states.generated.ts` from virtFS — skips
 * the FSM if its states module has not yet landed.
 */
export declare class FsmDispatcherGenerator implements SourceGenerator {
    readonly id = "70-fsm.dispatcher";
    execute(ctx: GenerationContext): Promise<GenerationResult>;
}
//# sourceMappingURL=70-fsm-dispatcher.d.ts.map