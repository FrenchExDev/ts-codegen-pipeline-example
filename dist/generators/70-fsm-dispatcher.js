import { withBanner, } from '@frenchexdev/ts-codegen-pipeline';
import { scanFsms } from './shared/scan-fsms.js';
/**
 * Stage 70 — Per `@StateMachine`, emit `<ClassName>.dispatcher.generated.ts`
 * carrying a type-safe `dispatch<Prefix><E>(state, event, payload)` function.
 * Reads the partner `<ClassName>.states.generated.ts` from virtFS — skips
 * the FSM if its states module has not yet landed.
 */
export class FsmDispatcherGenerator {
    id = '70-fsm.dispatcher';
    async execute(ctx) {
        const diagnostics = [];
        let emittedSomething = false;
        for (const fsm of scanFsms(ctx.project)) {
            const statesRel = `${fsm.className}.states.generated.ts`;
            if (!ctx.virtFs.has(statesRel))
                continue;
            const body = renderDispatcher(fsm);
            const r = ctx.virtFs.addSource({
                relPath: `${fsm.className}.dispatcher.generated.ts`,
                contents: withBanner(body, { producerId: this.id }),
                producerId: this.id,
            });
            if (r.newOrChanged)
                emittedSomething = true;
            if (r.diagnostics)
                diagnostics.push(...r.diagnostics);
        }
        return { emittedSomething, diagnostics };
    }
}
function renderDispatcher(fsm) {
    const prefix = capitalize(fsm.args.entity);
    const tableEntries = fsm.transitions
        .map(t => `  { from: '${t.from}', to: '${t.to}', via: '${t.via}' },`)
        .join('\n');
    return [
        `import type {`,
        `  ${prefix}State,`,
        `  ${prefix}Event,`,
        `  ${prefix}EventOf,`,
        `  ${prefix}TargetOf,`,
        `} from './${fsm.className}.states.generated.js';`,
        ``,
        `const ${prefix}TransitionTable: ReadonlyArray<{ readonly from: ${prefix}State; readonly to: ${prefix}State; readonly via: ${prefix}Event }> = [`,
        tableEntries,
        `];`,
        ``,
        `export function dispatch${prefix}<E extends ${prefix}Event>(`,
        `  state: ${prefix}State,`,
        `  event: E,`,
        `  _payload: ${prefix}EventOf<E>,`,
        `): ${prefix}TargetOf<E> | ${prefix}State {`,
        `  for (const t of ${prefix}TransitionTable) {`,
        `    if (t.from === state && t.via === event) {`,
        `      return t.to as ${prefix}TargetOf<E>;`,
        `    }`,
        `  }`,
        `  return state;`,
        `}`,
        ``,
    ].join('\n');
}
function capitalize(s) {
    return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1);
}
//# sourceMappingURL=70-fsm-dispatcher.js.map