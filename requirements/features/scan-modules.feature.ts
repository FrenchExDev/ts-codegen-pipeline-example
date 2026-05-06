import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeScanHelpersRequirement } from '../requirements/req-sge-scan-helpers.js';

@Satisfies(ReqSgeScanHelpersRequirement)
export abstract class ScanModulesFeature extends Feature {
  readonly id = 'SGE-SCAN-MODULES';
  readonly title = 'scanModules — merge stacked @Provides/@Requires, sort by args.name';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract mergesAndSortsProvidesAndRequires(): ACResult;
  abstract returnsModulesSortedByArgsName(): ACResult;
  abstract scanModulesReturnsEmptyOnEmptyProject(): ACResult;
}
