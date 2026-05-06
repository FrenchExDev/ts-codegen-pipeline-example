import { StateMachine, State, Transition } from '../attributes.js';

@StateMachine({ kind: 'fsm', name: 'OrderFsm', entity: 'order' })
export class OrderFsm {
  @State({ kind: 'state', name: 'pending', initial: true })
  pending!: never;

  @State({ kind: 'state', name: 'paid' })
  paid!: never;

  @State({ kind: 'state', name: 'shipped', terminal: true })
  shipped!: never;

  @Transition({ kind: 'transition', from: 'pending', to: 'paid', via: 'pay' })
  pay(_amount: number): void {
    /* declarative — payload type is inferred from this signature */
  }

  @Transition({ kind: 'transition', from: 'paid', to: 'shipped', via: 'ship' })
  ship(): void {
    /* declarative */
  }
}
