import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class EntityRepositoryGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-ENTITY-REPOSITORY';
  readonly title = '20-entity.repository — emit Repository<E,Key> interface per @Entity';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract entityRepositoryEmitsPerEntity(): ACResult;
  abstract entityRepositoryImportsKeyFromDto(): ACResult;
}
