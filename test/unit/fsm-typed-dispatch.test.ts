import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { FsmTypedDispatchFeature } from '../../requirements/features/fsm-typed-dispatch.feature.js';
import { makeIndustrialSandbox, DEFAULT_INPUT_FILES } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(FsmTypedDispatchFeature)
class FsmTypedDispatchTests {
  @Verifies<FsmTypedDispatchFeature>('statesUnionMatchesDeclaredStates')
  async stateUnionShape() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const states = fs.readFileSync(
        path.join(sb.outDir, 'OrderFsm.states.generated.ts'),
        'utf8',
      );
      expect(states).toContain(`export type OrderState = 'paid' | 'pending' | 'shipped';`);
      expect(states).toContain(`export type OrderInitial = 'pending';`);
      expect(states).toContain(`export type OrderTerminal = 'shipped';`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<FsmTypedDispatchFeature>('transitionGraphIsDiscriminatedUnion')
  async transitionGraphShape() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const states = fs.readFileSync(
        path.join(sb.outDir, 'OrderFsm.states.generated.ts'),
        'utf8',
      );
      expect(states).toContain(`export type OrderTransition =`);
      expect(states).toContain(
        `{ from: 'pending'; to: 'paid'; via: 'pay'; payload: { amount: number } }`,
      );
      expect(states).toContain(
        `{ from: 'paid'; to: 'shipped'; via: 'ship'; payload: Record<string, never> }`,
      );
      expect(states).toContain(`export type OrderEventOf<E extends OrderEvent>`);
      expect(states).toContain(`export type OrderTargetOf<E extends OrderEvent>`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<FsmTypedDispatchFeature>('dispatcherInfersTargetFromEvent')
  async dispatcherSignatureShape() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const dispatcher = fs.readFileSync(
        path.join(sb.outDir, 'OrderFsm.dispatcher.generated.ts'),
        'utf8',
      );
      expect(dispatcher).toContain(`export function dispatchOrder<E extends OrderEvent>(`);
      expect(dispatcher).toContain(`state: OrderState,`);
      expect(dispatcher).toContain(`event: E,`);
      expect(dispatcher).toContain(`_payload: OrderEventOf<E>,`);
      expect(dispatcher).toContain(`): OrderTargetOf<E> | OrderState`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<FsmTypedDispatchFeature>('danglingLifecycleEmitsWarningNotError')
  async danglingLifecycleProducesNonErrorDiagnostic() {
    // Override Order entity to reference 'GhostFsm' AND remove the OrderFsm input.
    const order = DEFAULT_INPUT_FILES['entities/order.entity.ts']!.replace(
      `lifecycle: 'OrderFsm'`,
      `lifecycle: 'GhostFsm'`,
    ).replace(`stateOf: 'OrderFsm'`, `stateOf: 'GhostFsm'`);

    // Reuse defaults for User/Product/Module, replace order entity, drop fsm/order-fsm.ts.
    const sb = makeIndustrialSandbox({
      omitDefaultInputs: true,
      extraSources: {
        'entities/user.entity.ts': DEFAULT_INPUT_FILES['entities/user.entity.ts']!,
        'entities/product.entity.ts': DEFAULT_INPUT_FILES['entities/product.entity.ts']!,
        'entities/order.entity.ts': order,
        'modules/shop.module.ts': DEFAULT_INPUT_FILES['modules/shop.module.ts']!,
      },
    });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const dangling = outcome.diagnostics.filter(d =>
        d.message.includes('GhostFsm') && d.severity !== 'error',
      );
      expect(dangling.length).toBeGreaterThan(0);
    } finally {
      sb.cleanup();
    }
  }
}

export { FsmTypedDispatchTests };
