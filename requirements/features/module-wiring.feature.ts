import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqModuleWiringRequirement } from '../requirements/req-module-wiring.js';

@Satisfies(ReqModuleWiringRequirement)
export abstract class ModuleWiringFeature extends Feature {
  readonly id = 'SGE-MODULE-WIRING';
  readonly title = '@Module / @Provides / @Requires composes a typed graph';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract providesResolvedToEntityClasses(): ACResult;
  abstract requiresValidatedAgainstKnownModules(): ACResult;
  abstract cycleDetectionFailsFast(): ACResult;
  abstract wiringTypechecks(): ACResult;
}
