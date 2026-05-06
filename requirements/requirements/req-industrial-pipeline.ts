import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Anchor Requirement of `@frenchexdev/sourcegen-example`: the multi-stage
 * pipeline weaves Module × Entity × FSM input families and reaches a
 * fixpoint in three iterations (forward stages emit at iter 0, the
 * backward-edge registry emits at iter 1, convergence at iter 2).
 */
export abstract class ReqIndustrialPipelineRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-INDUSTRIAL-PIPELINE';
  readonly title = 'Multi-stage pipeline weaves Module × Entity × FSM and converges in 3 iterations';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      'Running `runFixpoint` on the canonical demo project (3 entities, 1 FSM, 1 module) shall: (a) execute every stage of every decorator family without error; (b) reach the fixpoint in exactly three iterations driven by the `00-entity.registry` backward-edge stage; (c) emit zero files when the input project carries no decorated classes.',
  };

  readonly rationale = {
    claim:
      'Convergence in three iterations proves the runner honours both same-iteration ts-morph visibility (sibling stages see each other within iter N) and cross-iteration backward edges (a lex-earlier stage consumes a lex-later stage\'s output via virtFS, forcing iter N+1).',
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
      describes: '`outcome.iterations === 3` and `outcome.ok === true` after a run on the canonical project.',
      binds: ['fixpointReachedInThreeIterations'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'Every decorator family (@Module, @Entity, @Field, @StateMachine, @State, @Transition) yields at least one matching scan hit and corresponding emission.',
      binds: ['allDecoratorFamiliesScannedExhaustively'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'The barrel re-exports the entity-registry — proving `00-entity.registry` emitted in iter 1 (after `20-entity.repository` ran in iter 0).',
      binds: ['crossIterHandoffViaBackwardEdge'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'Run on a project with no decorated classes returns `ok: true`, zero emissions, single iteration.',
      binds: ['zeroEmissionWhenInputsEmpty'],
    },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'High' as const,
    ifNotMet:
      'The "fixpoint codegen" claim of the engine is unsubstantiated; consumers cannot rely on multi-iteration semantics.',
  };
}
