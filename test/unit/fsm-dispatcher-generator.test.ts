import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { FsmDispatcherGeneratorFeature } from '../../requirements/features/fsm-dispatcher-generator.feature.js';
import { FsmStatesGenerator } from '../../src/generators/40-fsm-states.js';
import { FsmDispatcherGenerator } from '../../src/generators/70-fsm-dispatcher.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(FsmDispatcherGeneratorFeature)
class FsmDispatcherGeneratorTests {
  @Verifies<FsmDispatcherGeneratorFeature>('fsmDispatcherEmitsPerFsm')
  async emitsDispatcherWhenStatesPresent() {
    const sb = makeIndustrialSandbox({
      generators: [new FsmStatesGenerator(), new FsmDispatcherGenerator()],
    });
    try {
      await runFixpoint(sb.cfg);
      const dispatcher = fs.readFileSync(
        path.join(sb.outDir, 'OrderFsm.dispatcher.generated.ts'),
        'utf8',
      );
      expect(dispatcher).toContain(`export function dispatchOrder<E extends OrderEvent>(`);
      expect(dispatcher).toContain(`OrderTransitionTable`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<FsmDispatcherGeneratorFeature>('fsmDispatcherSkipsWhenStatesMissing')
  async skipsWhenStatesAbsent() {
    // Dispatcher alone: no states module present → must not emit, must not crash.
    const sb = makeIndustrialSandbox({ generators: [new FsmDispatcherGenerator()] });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const filesOnDisk = fs.existsSync(sb.outDir) ? fs.readdirSync(sb.outDir) : [];
      expect(filesOnDisk.filter(f => f.endsWith('.dispatcher.generated.ts'))).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }
}

export { FsmDispatcherGeneratorTests };
