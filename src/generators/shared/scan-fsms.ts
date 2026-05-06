import { findDecorated } from '@frenchexdev/ts-codegen-pipeline';
import type { MethodDeclaration, Project } from 'ts-morph';
import type { StateMachineArgs, StateArgs, TransitionArgs } from '../../attributes.js';

export interface ScannedFsmState {
  readonly name: string;
  readonly initial: boolean;
  readonly terminal: boolean;
}

export interface ScannedFsmTransition {
  readonly from: string;
  readonly to: string;
  readonly via: string;
  /** Method parameter list as `{ name: typeText }` pairs. Empty array
   * means the dispatcher payload is `Record<string, never>`. */
  readonly payload: ReadonlyArray<{ readonly name: string; readonly typeText: string }>;
}

export interface ScannedFsm {
  readonly className: string;
  readonly args: StateMachineArgs;
  readonly states: readonly ScannedFsmState[];
  readonly transitions: readonly ScannedFsmTransition[];
  readonly sourceFilePath: string;
}

export function scanFsms(project: Project): readonly ScannedFsm[] {
  const statesByOwner = new Map<unknown, ScannedFsmState[]>();
  for (const hit of findDecorated(project, 'State')) {
    if (hit.target.kind !== 'property') continue;
    const args = hit.args as Partial<StateArgs> & { kind: string };
    if (args.kind !== 'state' || typeof args.name !== 'string') continue;
    const list = statesByOwner.get(hit.target.owner) ?? [];
    list.push({
      name: args.name,
      initial: args.initial === true,
      terminal: args.terminal === true,
    });
    statesByOwner.set(hit.target.owner, list);
  }

  const transitionsByOwner = new Map<unknown, ScannedFsmTransition[]>();
  for (const hit of findDecorated(project, 'Transition')) {
    if (hit.target.kind !== 'method') continue;
    const args = hit.args as Partial<TransitionArgs> & { kind: string };
    if (
      args.kind !== 'transition' ||
      typeof args.from !== 'string' ||
      typeof args.to !== 'string' ||
      typeof args.via !== 'string'
    ) {
      continue;
    }
    const method = hit.target.node as MethodDeclaration;
    const payload = method.getParameters().map(p => ({
      name: p.getName().replace(/^_/, ''),
      typeText: p.getType().getText(p),
    }));
    const list = transitionsByOwner.get(hit.target.owner) ?? [];
    list.push({ from: args.from, to: args.to, via: args.via, payload });
    transitionsByOwner.set(hit.target.owner, list);
  }

  const out: ScannedFsm[] = [];
  for (const hit of findDecorated(project, 'StateMachine')) {
    if (hit.target.kind !== 'class') continue;
    const args = hit.args as Partial<StateMachineArgs> & { kind: string };
    if (args.kind !== 'fsm' || typeof args.name !== 'string' || typeof args.entity !== 'string') continue;
    const cls = hit.target.node;
    const className = cls.getName();
    if (!className) continue;
    const states = [...(statesByOwner.get(cls) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
    const transitions = [...(transitionsByOwner.get(cls) ?? [])].sort((a, b) =>
      a.via.localeCompare(b.via),
    );
    out.push({
      className,
      args: args as StateMachineArgs,
      states,
      transitions,
      sourceFilePath: cls.getSourceFile().getFilePath(),
    });
  }
  out.sort((a, b) => a.args.name.localeCompare(b.args.name));
  return out;
}
