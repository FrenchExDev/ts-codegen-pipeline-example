import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Requirement: every `@StateMachine` projects to a typed states-union
 * module, a discriminated-union transition graph, and a `dispatch<Prefix><E>`
 * function that infers the target state from the event variable. Dangling
 * `lifecycle` references on `@Entity` emit a warning diagnostic — never an
 * error — so the pipeline keeps running.
 */
export abstract class ReqFsmTypedDispatchRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-FSM-TYPED-DISPATCH';
  readonly title = '@StateMachine → state-union + transition graph + type-safe dispatcher';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      'For every `@StateMachine({kind:"fsm", name, entity})` class, the pipeline shall emit `<Class>.states.generated.ts` (state literal-union, initial / terminal markers, transition discriminated-union, EventOf / TargetOf accessors) and `<Class>.dispatcher.generated.ts` (typed `dispatch<Prefix><E>` function). An `@Entity({lifecycle: "<X>"})` referencing a missing FSM shall emit a non-error diagnostic but shall not abort the run.',
  };

  readonly rationale = {
    claim:
      'No-magic-string FSM dispatch is the unique value proposition of decorator-driven state machines vs. hand-rolled switch tables. Demonstrating it through codegen proves the pipeline can host real-world lifecycle modeling.',
    kind: 'principle' as const,
    evidence: [
      {
        kind: 'expert-opinion' as const,
        expert: 'Stéphane Erard — sourcegen industrial plan 2026-05-06',
        recordedAt: '2026-05-06',
      },
    ],
  };

  readonly fitCriteria = [
    {
      kind: 'unit-test' as const,
      describes:
        'OrderFsm.states.generated.ts contains `OrderState = "pending" | "paid" | "shipped"` and the initial / terminal markers.',
      binds: ['statesUnionMatchesDeclaredStates'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'OrderFsm.states.generated.ts declares `OrderTransition` as a discriminated union with `from`, `to`, `via`, `payload` fields per @Transition.',
      binds: ['transitionGraphIsDiscriminatedUnion'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'OrderFsm.dispatcher.generated.ts exports `dispatchOrder<E extends OrderEvent>(state, event, payload): OrderTargetOf<E> | OrderState`.',
      binds: ['dispatcherInfersTargetFromEvent'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'Run with a dangling lifecycle ref returns `ok: true` and emits a non-error diagnostic mentioning the missing FSM name.',
      binds: ['danglingLifecycleEmitsWarningNotError'],
    },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'Medium' as const,
    ifNotMet:
      'FSM dispatchers fall back to magic strings or runtime-only validation, eroding the type-safety claim of the pipeline.',
  };
}
