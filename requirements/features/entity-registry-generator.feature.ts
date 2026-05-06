import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class EntityRegistryGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-ENTITY-REGISTRY';
  readonly title = '00-entity.registry — backward-edge stage; emits conditional-typed registry';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract entityRegistrySkipsWhenNoRepositoriesPresent(): ACResult;
  abstract entityRegistryEmitsConditionalUnion(): ACResult;
}
