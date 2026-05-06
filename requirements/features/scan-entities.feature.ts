import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeScanHelpersRequirement } from '../requirements/req-sge-scan-helpers.js';

@Satisfies(ReqSgeScanHelpersRequirement)
export abstract class ScanEntitiesFeature extends Feature {
  readonly id = 'SGE-SCAN-ENTITIES';
  readonly title = 'scanEntities — group @Field into owner @Entity, sort, filter on kind';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract returnsEntitiesSortedByClassName(): ACResult;
  abstract groupsFieldDecoratorsToOwnerEntity(): ACResult;
  abstract rejectsNonEntityKindHits(): ACResult;
  abstract returnsEmptyArrayOnEmptyProject(): ACResult;
}
