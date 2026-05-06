import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Requirement: `@Module` / `@Provides` / `@Requires` decorators compose
 * into a typed module graph with topological order. Cycles in the
 * `@Requires` relation must abort the run with a `SG-WIRING-CYCLE`
 * error diagnostic before the disk commit.
 */
export abstract class ReqModuleWiringRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-MODULE-WIRING';
  readonly title = '@Module / @Provides / @Requires compose a typed graph without cycles';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      'Every `@Module({kind:"module", ...})` class shall be projected into `<Class>.module.generated.ts` carrying name, version, provides[] and requires[] as `as const` literal-tuples; the aggregate `wiring.generated.ts` shall expose a typed `ModuleGraph` and a `TopologicalOrder` array. A `@Requires` cycle shall abort the run with `SG-WIRING-CYCLE` (severity error).',
  };

  readonly rationale = {
    claim:
      'Module composition with typed bindings is the discriminator between ad-hoc DI containers and verifiable module graphs. Demonstrating cycle detection at codegen time proves the pipeline can enforce architecture invariants before runtime.',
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
        'wiring.generated.ts exposes `ModuleGraph.shop` whose `provides` list matches @Provides args alphabetically sorted.',
      binds: ['providesResolvedToEntityClasses'],
    },
    {
      kind: 'unit-test' as const,
      describes: '@Requires modules unknown to the project (external deps) are tolerated — no diagnostic.',
      binds: ['requiresValidatedAgainstKnownModules'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'A cyclic @Requires graph produces `SG-WIRING-CYCLE` with severity error and aborts the run.',
      binds: ['cycleDetectionFailsFast'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'wiring.generated.ts compiles under tsc --noEmit when imported alongside the module manifests.',
      binds: ['wiringTypechecks'],
    },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'Medium' as const,
    ifNotMet:
      'Module composition becomes implicit / runtime-only; architecture invariants leak into production.',
  };
}
