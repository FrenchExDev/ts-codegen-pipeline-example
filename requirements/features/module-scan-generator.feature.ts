import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class ModuleScanGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-MODULE-SCAN';
  readonly title = '10-module.scan — emit one manifest per @Module with literal tuples';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract moduleScanEmitsPerModuleManifest(): ACResult;
  abstract moduleScanLiteralTupleShape(): ACResult;
}
