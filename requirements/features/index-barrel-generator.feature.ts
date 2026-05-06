import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class IndexBarrelGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-INDEX-BARREL';
  readonly title = '99-index.barrel — re-export every sibling *.generated.ts alphabetically';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract indexBarrelReExportsSiblingsAlphabetically(): ACResult;
  abstract indexBarrelExcludesSelfReference(): ACResult;
}
