import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class EntityMapperGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-ENTITY-MAPPER';
  readonly title = '50-entity.mapper — emit Mapper<E,DTO> per @Entity, defensive read of DTO';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract entityMapperSkipsWhenDtoMissing(): ACResult;
  abstract entityMapperEmitsPerEntity(): ACResult;
}
