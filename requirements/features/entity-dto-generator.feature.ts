import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class EntityDtoGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-ENTITY-DTO';
  readonly title = '30-entity.dto — emit CreateInput/UpdateInput/Output/Key types per @Entity';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract entityDtoEmitsPerEntity(): ACResult;
  abstract entityDtoUsesDistributiveOmitForCreateInput(): ACResult;
}
