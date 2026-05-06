import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqEntityScaffoldingRequirement } from '../requirements/req-entity-scaffolding.js';

@Satisfies(ReqEntityScaffoldingRequirement)
export abstract class EntityScaffoldingFeature extends Feature {
  readonly id = 'SGE-ENTITY-SCAFFOLDING';
  readonly title = '@Entity → typed Repository + DTO + Mapper + Validator';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract repositoryShapeMatchesEntityFields(): ACResult;
  abstract dtoUsesDistributiveOmitAndBranded(): ACResult;
  abstract mapperRoundTripsEntity(): ACResult;
  abstract validatorEnforcesPkAndUnique(): ACResult;
}
