import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Requirement of `@frenchexdev/sourcegen-example`: every `@Entity` class
 * shall be projected by the multi-stage pipeline into four sibling
 * artefacts (Repository + DTO + Mapper + Validator). The diagnostic
 * slice asserts the Repository projection only; DTO / Mapper / Validator
 * land as later stages plug in.
 */
export abstract class ReqEntityScaffoldingRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-ENTITY-SCAFFOLDING';
  readonly title = 'Every @Entity produces a typed Repository, DTO, Mapper, and Validator';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      "Each `@Entity({kind:'entity',...})` class shall be projected by the codegen pipeline into four sibling artefacts: a typed `Repository<E, EntityId<K>>` interface, a DTO module using DistributiveOmit + Branded type-level constructs, an Entity ↔ DTO Mapper, and a Validator enforcing pk/unique/state constraints. Adding a new entity must trigger emission of all four without infra changes (open/closed via codegen).",
  };

  readonly rationale = {
    claim:
      'Industrial DDD scaffolding (NestJS, EF Core, MikroORM, MapStruct) converges on this Repository+DTO+Mapper+Validator quadruple. Demonstrating it through codegen proves the pipeline hosts real-world ORM/projection patterns, not toy companions.',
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
        'For each @Entity, a <Class>.repository.generated.ts is emitted whose exported interface inherits Repository<E, EntityId<K>> with the correct key brand.',
      binds: ['repositoryShapeMatchesEntityFields'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'The DTO module references DistributiveOmit + Branded + EntityId; exports CreateInput, UpdateInput, Output, Key types per entity.',
      binds: ['dtoUsesDistributiveOmitAndBranded'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'The Mapper module imports the DTO sibling and the entity source, exposes a fromCreateInput(input: <E>CreateInput): <E> helper.',
      binds: ['mapperRoundTripsEntity'],
    },
    {
      kind: 'unit-test' as const,
      describes:
        'The Validator brands pk fields as EntityId<K>, refs as EntityId<otherK>, and stateOf fields to the FSM state literal-union.',
      binds: ['validatorEnforcesPkAndUnique'],
    },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'Medium' as const,
    ifNotMet:
      'The pipeline cannot host realistic DDD patterns; consumers cannot rely on multi-stage codegen for production scaffolding.',
  };
}
