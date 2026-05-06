import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class ModuleWiringGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-MODULE-WIRING';
  readonly title = '80-module.wiring — emit aggregate graph; detect cycles, abort';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract moduleWiringEmitsAggregateGraph(): ACResult;
  abstract moduleWiringDetectsCyclesAndAborts(): ACResult;
}
