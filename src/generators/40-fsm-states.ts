import {
  withBanner,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanFsms, type ScannedFsm, type ScannedFsmTransition } from './shared/scan-fsms.js';

/**
 * Stage 40 — Per `@StateMachine`, emit `<ClassName>.states.generated.ts`
 * carrying the state literal-union, initial / terminal markers, and the
 * transition graph as a discriminated union (`from`, `to`, `via`,
 * `payload`). Includes conditional helpers `<Fsm>EventOf<E>` and
 * `<Fsm>TargetOf<E>` for type-safe dispatch downstream.
 *
 * Pure scan: no virtFS reads, emits at iteration 0.
 */
export class FsmStatesGenerator implements SourceGenerator {
  readonly id = '40-fsm.states';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const diagnostics: Diagnostic[] = [];
    let emittedSomething = false;

    for (const fsm of scanFsms(ctx.project)) {
      const body = renderStates(fsm);
      const r = ctx.virtFs.addSource({
        relPath: `${fsm.className}.states.generated.ts`,
        contents: withBanner(body, { producerId: this.id }),
        producerId: this.id,
      });
      if (r.newOrChanged) emittedSomething = true;
      if (r.diagnostics) diagnostics.push(...r.diagnostics);
    }

    return { emittedSomething, diagnostics };
  }
}

function renderStates(fsm: ScannedFsm): string {
  const prefix = capitalize(fsm.args.entity);
  const stateNames = fsm.states.map(s => s.name);
  const initial = fsm.states.find(s => s.initial)?.name ?? stateNames[0] ?? 'unknown';
  const terminals = fsm.states.filter(s => s.terminal).map(s => s.name);

  const stateUnion = stateNames.length === 0 ? 'never' : stateNames.map(n => `'${n}'`).join(' | ');
  const terminalUnion = terminals.length === 0 ? 'never' : terminals.map(n => `'${n}'`).join(' | ');
  const transitionUnion =
    fsm.transitions.length === 0
      ? 'never'
      : fsm.transitions.map(t => `\n  | ${renderTransitionMember(t)}`).join('');

  return [
    `export type ${prefix}State = ${stateUnion};`,
    `export type ${prefix}Initial = '${initial}';`,
    `export type ${prefix}Terminal = ${terminalUnion};`,
    ``,
    `export type ${prefix}Transition =${transitionUnion};`,
    ``,
    `export type ${prefix}Event = ${prefix}Transition extends never ? never : ${prefix}Transition['via'];`,
    `export type ${prefix}EventOf<E extends ${prefix}Event> = Extract<${prefix}Transition, { via: E }>['payload'];`,
    `export type ${prefix}TargetOf<E extends ${prefix}Event> = Extract<${prefix}Transition, { via: E }>['to'];`,
    ``,
  ].join('\n');
}

function renderTransitionMember(t: ScannedFsmTransition): string {
  const payloadShape =
    t.payload.length === 0
      ? 'Record<string, never>'
      : `{ ${t.payload.map(p => `${p.name}: ${p.typeText}`).join('; ')} }`;
  return `{ from: '${t.from}'; to: '${t.to}'; via: '${t.via}'; payload: ${payloadShape} }`;
}

function capitalize(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}
