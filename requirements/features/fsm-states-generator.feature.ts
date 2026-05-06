import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class FsmStatesGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-FSM-STATES';
  readonly title = '40-fsm.states — emit state-union + discriminated transition graph';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract fsmStatesEmitsPerFsm(): ACResult;
  abstract fsmStatesDiscriminatedUnionShape(): ACResult;
}
