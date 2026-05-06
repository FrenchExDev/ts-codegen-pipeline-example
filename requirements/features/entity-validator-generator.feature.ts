import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class EntityValidatorGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-ENTITY-VALIDATOR';
  readonly title = '60-entity.validator — emit Validated shape; warn on dangling lifecycle';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract entityValidatorEmitsPerEntity(): ACResult;
  abstract entityValidatorWarnsOnDanglingLifecycle(): ACResult;
}
