import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqSgeGeneratorsRequirement } from '../requirements/req-sge-generators.js';

@Satisfies(ReqSgeGeneratorsRequirement)
export abstract class FsmDispatcherGeneratorFeature extends Feature {
  readonly id = 'SGE-GEN-FSM-DISPATCHER';
  readonly title = '70-fsm.dispatcher — emit typed dispatch function with conditional return type';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract fsmDispatcherEmitsPerFsm(): ACResult;
  abstract fsmDispatcherSkipsWhenStatesMissing(): ACResult;
}
