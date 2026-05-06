import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { ScanFsmsFeature } from '../../requirements/features/scan-fsms.feature.js';
import { scanFsms } from '../../src/generators/shared/scan-fsms.js';
import { makeInMemoryProject, ATTRIBUTES_INLINE } from '../helpers/in-memory-project.js';

@FeatureTest(ScanFsmsFeature)
class ScanFsmsTests {
  @Verifies<ScanFsmsFeature>('extractsStatesWithInitialAndTerminalFlags')
  async statesWithMarkers() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/sample.fsm.ts': [
        `import { StateMachine, State } from './attributes.js';`,
        `@StateMachine({ kind: 'fsm', name: 'SampleFsm', entity: 'sample' })`,
        `export class SampleFsm {`,
        `  @State({ kind: 'state', name: 'a', initial: true }) a!: never;`,
        `  @State({ kind: 'state', name: 'b' }) b!: never;`,
        `  @State({ kind: 'state', name: 'c', terminal: true }) c!: never;`,
        `}`,
      ].join('\n'),
    });
    const fsms = scanFsms(project);
    expect(fsms).toHaveLength(1);
    const fsm = fsms[0]!;
    expect(fsm.states.map(s => s.name)).toEqual(['a', 'b', 'c']);
    expect(fsm.states.find(s => s.name === 'a')!.initial).toBe(true);
    expect(fsm.states.find(s => s.name === 'c')!.terminal).toBe(true);
    expect(fsm.states.find(s => s.name === 'b')!.initial).toBe(false);
  }

  @Verifies<ScanFsmsFeature>('extractsTransitionsWithPayloadFromMethodParameters')
  async transitionsWithPayload() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/sample.fsm.ts': [
        `import { StateMachine, State, Transition } from './attributes.js';`,
        `@StateMachine({ kind: 'fsm', name: 'SampleFsm', entity: 'sample' })`,
        `export class SampleFsm {`,
        `  @State({ kind: 'state', name: 'a', initial: true }) a!: never;`,
        `  @State({ kind: 'state', name: 'b' }) b!: never;`,
        `  @Transition({ kind: 'transition', from: 'a', to: 'b', via: 'go' })`,
        `  go(_amount: number, _label: string): void {}`,
        `  @Transition({ kind: 'transition', from: 'b', to: 'a', via: 'reset' })`,
        `  reset(): void {}`,
        `}`,
      ].join('\n'),
    });
    const fsms = scanFsms(project);
    const fsm = fsms[0]!;
    const go = fsm.transitions.find(t => t.via === 'go')!;
    const reset = fsm.transitions.find(t => t.via === 'reset')!;
    expect(go.from).toBe('a');
    expect(go.to).toBe('b');
    expect(go.payload.map(p => p.name)).toEqual(['amount', 'label']);
    expect(reset.payload).toEqual([]);
  }

  @Verifies<ScanFsmsFeature>('scanFsmsReturnsEmptyOnEmptyProject')
  async emptyOnEmptyProject() {
    const project = makeInMemoryProject({ 'src/empty.ts': `export const X = 1;\n` });
    expect(scanFsms(project)).toEqual([]);
  }
}

export { ScanFsmsTests };
