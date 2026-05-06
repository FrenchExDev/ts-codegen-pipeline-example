import { Feature, Priority, Satisfies, type ACResult } from '@frenchexdev/requirements-core';
import { ReqFsmTypedDispatchRequirement } from '../requirements/req-fsm-typed-dispatch.js';

@Satisfies(ReqFsmTypedDispatchRequirement)
export abstract class FsmTypedDispatchFeature extends Feature {
  readonly id = 'SGE-FSM-TYPED-DISPATCH';
  readonly title = '@StateMachine → state-union + transition graph + typed dispatcher';
  readonly priority = Priority.High;
  readonly enabled = true;

  abstract statesUnionMatchesDeclaredStates(): ACResult;
  abstract transitionGraphIsDiscriminatedUnion(): ACResult;
  abstract dispatcherInfersTargetFromEvent(): ACResult;
  abstract danglingLifecycleEmitsWarningNotError(): ACResult;
}
