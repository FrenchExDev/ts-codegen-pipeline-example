import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqDeterminismAndVerifiabilityRequirement } from '../requirements/req-determinism-and-verifiability.js';

@Satisfies(ReqDeterminismAndVerifiabilityRequirement)
export abstract class DeterminismVerifiabilityFeature extends Feature {
  readonly id = 'SGE-DETERMINISM-VERIFIABILITY';
  readonly title = 'Determinism + verify + prune + conflict + typecheck';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract fiveRunsByteIdentical(): ACResult;
  abstract verifyAfterRunIsClean(): ACResult;
  abstract verifyDetectsHandEdit(): ACResult;
  abstract deletedInputRemovesGenerated(): ACResult;
  abstract conflictingProducersFailWithSG0020(): ACResult;
  abstract generatedOutputTypechecks(): ACResult;
}
