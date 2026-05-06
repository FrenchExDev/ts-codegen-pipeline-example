import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Unit-level Requirement: the three `findDecorated`-based scan helpers
 * (`scanEntities`, `scanModules`, `scanFsms`) must extract decorator-grouped
 * domain objects deterministically (alphabetic sort by canonical key),
 * filter on the `kind` discriminator, and tolerate an empty project.
 */
export abstract class ReqSgeScanHelpersRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-SCAN-HELPERS';
  readonly title = 'Scan helpers extract decorator-grouped domain objects deterministically';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      "Each scan helper (`scanEntities`, `scanModules`, `scanFsms`) shall: (a) walk the ts-morph project for the matching decorator family; (b) reject hits whose `kind` discriminator does not match the expected literal; (c) return an alphabetically-sorted array (by class name for entities/fsms, by `args.name` for modules); (d) return an empty array when the project carries no matching decorators — never throw.",
  };

  readonly rationale = {
    claim:
      'Scan helpers are the deterministic entry points of the pipeline. Bugs in them would silently corrupt every downstream generator. Direct unit-level coverage catches regressions before they appear as integration-test failures with diffuse blame.',
    kind: 'principle' as const,
    evidence: [
      {
        kind: 'expert-opinion' as const,
        expert: 'Stéphane Erard — sourcegen unit-level coverage 2026-05-06',
        recordedAt: '2026-05-06',
      },
    ],
  };

  readonly fitCriteria = [
    {
      kind: 'unit-test' as const,
      describes: 'scanEntities returns entities sorted alphabetically by className with all @Field-decorated properties grouped.',
      binds: ['returnsEntitiesSortedByClassName', 'groupsFieldDecoratorsToOwnerEntity'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'scanEntities rejects hits whose kind is not "entity" and tolerates an empty project.',
      binds: ['rejectsNonEntityKindHits', 'returnsEmptyArrayOnEmptyProject'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'scanModules merges multiple @Provides / @Requires on a single class and sorts the merged lists.',
      binds: ['mergesAndSortsProvidesAndRequires', 'returnsModulesSortedByArgsName'],
    },
    {
      kind: 'unit-test' as const,
      describes: 'scanFsms extracts state markers + transitions with method-parameter payload shapes.',
      binds: ['extractsStatesWithInitialAndTerminalFlags', 'extractsTransitionsWithPayloadFromMethodParameters'],
    },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'Medium' as const,
    ifNotMet:
      'Silent corruption of every downstream generator; integration test failures with diffuse blame.',
  };
}
