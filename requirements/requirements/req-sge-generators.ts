import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Unit-level Requirement: each of the 10 production stage generators
 * implements the `SourceGenerator` contract correctly — emits one file
 * per matching decorator hit, applies the banner, returns the right
 * `emittedSomething` flag, and (for virtFS-reading stages) skips
 * defensively when its inputs have not yet landed.
 */
export abstract class ReqSgeGeneratorsRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-GENERATORS';
  readonly title = 'Per-stage generators emit correctly-shaped artefacts respecting input/output contracts';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      'Each `SourceGenerator` in the pipeline shall: (a) declare a stable `id` matching its `<NN>-<area>.<role>` lex-sortable convention; (b) emit one banner-wrapped file per matching scan hit, with the banner producer-id matching `this.id`; (c) for stages reading virtFS dependencies, skip emission when the dependency has not yet landed (return `emittedSomething: false`, never crash); (d) for the registry/wiring stages, refuse to emit when their aggregate inputs are absent.',
  };

  readonly rationale = {
    claim:
      'Each generator is a well-defined unit with its own contract. Unit-level coverage isolates regressions to one file rather than diffusing them across a 17-file integration sandbox.',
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
    { kind: 'unit-test' as const, describes: '00-entity.registry skips iteration 0 (no repositories yet) and emits at iteration 1.', binds: ['entityRegistrySkipsWhenNoRepositoriesPresent', 'entityRegistryEmitsConditionalUnion'] },
    { kind: 'unit-test' as const, describes: '10-module.scan emits one manifest per @Module with correct provides/requires literal tuples.', binds: ['moduleScanEmitsPerModuleManifest', 'moduleScanLiteralTupleShape'] },
    { kind: 'unit-test' as const, describes: '20-entity.repository emits one repository file per @Entity importing Key from DTO sibling.', binds: ['entityRepositoryEmitsPerEntity', 'entityRepositoryImportsKeyFromDto'] },
    { kind: 'unit-test' as const, describes: '30-entity.dto emits CreateInput/UpdateInput/Output/Key types per @Entity.', binds: ['entityDtoEmitsPerEntity', 'entityDtoUsesDistributiveOmitForCreateInput'] },
    { kind: 'unit-test' as const, describes: '40-fsm.states emits state-union + transition discriminated-union + EventOf/TargetOf accessors.', binds: ['fsmStatesEmitsPerFsm', 'fsmStatesDiscriminatedUnionShape'] },
    { kind: 'unit-test' as const, describes: '50-entity.mapper skips entities whose DTO has not landed in virtFS.', binds: ['entityMapperSkipsWhenDtoMissing', 'entityMapperEmitsPerEntity'] },
    { kind: 'unit-test' as const, describes: '60-entity.validator emits dangling-lifecycle warning and skips dangling stateOf imports.', binds: ['entityValidatorEmitsPerEntity', 'entityValidatorWarnsOnDanglingLifecycle'] },
    { kind: 'unit-test' as const, describes: '70-fsm.dispatcher emits typed dispatch function with conditional return type.', binds: ['fsmDispatcherEmitsPerFsm', 'fsmDispatcherSkipsWhenStatesMissing'] },
    { kind: 'unit-test' as const, describes: '80-module.wiring detects @Requires cycles and emits SG-WIRING-CYCLE error.', binds: ['moduleWiringEmitsAggregateGraph', 'moduleWiringDetectsCyclesAndAborts'] },
    { kind: 'unit-test' as const, describes: '99-index.barrel re-exports every sibling *.generated.ts in alphabetical order.', binds: ['indexBarrelReExportsSiblingsAlphabetically', 'indexBarrelExcludesSelfReference'] },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'Medium' as const,
    ifNotMet:
      'Generator regressions blame the integration sandbox; unit isolation lets us pinpoint the broken stage immediately.',
  };
}
