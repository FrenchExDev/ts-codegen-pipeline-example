import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { FsmStatesGeneratorFeature } from '../../requirements/features/fsm-states-generator.feature.js';
import { FsmStatesGenerator } from '../../src/generators/40-fsm-states.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(FsmStatesGeneratorFeature)
class FsmStatesGeneratorTests {
  @Verifies<FsmStatesGeneratorFeature>('fsmStatesEmitsPerFsm')
  async emitsStatesFilePerFsm() {
    const sb = makeIndustrialSandbox({ generators: [new FsmStatesGenerator()] });
    try {
      await runFixpoint(sb.cfg);
      expect(fs.existsSync(path.join(sb.outDir, 'OrderFsm.states.generated.ts'))).toBe(true);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<FsmStatesGeneratorFeature>('fsmStatesDiscriminatedUnionShape')
  async transitionGraphIsDiscriminatedUnion() {
    const sb = makeIndustrialSandbox({ generators: [new FsmStatesGenerator()] });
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
      expect(states).toContain(`export type OrderEventOf<E extends OrderEvent>`);
      expect(states).toContain(`export type OrderTargetOf<E extends OrderEvent>`);
    } finally {
      sb.cleanup();
    }
  }
}

export { FsmStatesGeneratorTests };
