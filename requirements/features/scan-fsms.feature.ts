import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeScanHelpersRequirement } from '../requirements/req-sge-scan-helpers.js';

@Satisfies(ReqSgeScanHelpersRequirement)
export abstract class ScanFsmsFeature extends Feature {
  readonly id = 'SGE-SCAN-FSMS';
  readonly title = 'scanFsms — extract states + transitions with method-parameter payloads';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract extractsStatesWithInitialAndTerminalFlags(): ACResult;
  abstract extractsTransitionsWithPayloadFromMethodParameters(): ACResult;
  abstract scanFsmsReturnsEmptyOnEmptyProject(): ACResult;
}
