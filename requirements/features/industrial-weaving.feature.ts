import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqIndustrialPipelineRequirement } from '../requirements/req-industrial-pipeline.js';

@Satisfies(ReqIndustrialPipelineRequirement)
export abstract class IndustrialWeavingFeature extends Feature {
  readonly id = 'SGE-INDUSTRIAL-WEAVING';
  readonly title = 'Module × Entity × FSM weaving with 3-iteration fixpoint convergence';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract fixpointReachedInThreeIterations(): ACResult;
  abstract allDecoratorFamiliesScannedExhaustively(): ACResult;
  abstract crossIterHandoffViaBackwardEdge(): ACResult;
  abstract zeroEmissionWhenInputsEmpty(): ACResult;
}
