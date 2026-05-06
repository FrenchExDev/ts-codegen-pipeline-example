import { withBanner, } from '@frenchexdev/ts-codegen-pipeline';
import { scanModules } from './shared/scan-modules.js';
/**
 * Stage 80 — Aggregate every emitted `<Class>.module.generated.ts`
 * (read via virtFS) and emit a single `wiring.generated.ts` carrying the
 * full module graph and a topological order. Detects cycles at codegen
 * time and emits an error-severity `SG-WIRING-CYCLE` diagnostic if any.
 */
export class ModuleWiringGenerator {
    id = '80-module.wiring';
    async execute(ctx) {
        const modules = scanModules(ctx.project);
        if (modules.length === 0)
            return { emittedSomething: false, diagnostics: [] };
        const allManifestsPresent = modules.every(m => ctx.virtFs.has(`${m.className}.module.generated.ts`));
        if (!allManifestsPresent)
            return { emittedSomething: false, diagnostics: [] };
        const diagnostics = [];
        const cycle = detectCycle(modules);
        if (cycle) {
            diagnostics.push({
                severity: 'error',
                code: 'SG-WIRING-CYCLE',
                message: `ModuleWiringCycle: ${cycle.join(' → ')}`,
                producerId: this.id,
            });
            return { emittedSomething: false, diagnostics };
        }
        const order = topologicalOrder(modules);
        const body = renderWiring(modules, order);
        const r = ctx.virtFs.addSource({
            relPath: 'wiring.generated.ts',
            contents: withBanner(body, { producerId: this.id }),
            producerId: this.id,
        });
        if (r.diagnostics)
            diagnostics.push(...r.diagnostics);
        return { emittedSomething: r.newOrChanged, diagnostics };
    }
}
function renderWiring(modules, order) {
    const importLines = modules.map(m => `import { ${m.className}Manifest } from './${m.className}.module.generated.js';`);
    const tableEntries = modules.map(m => `  ${quoteKey(m.args.name)}: ${m.className}Manifest,`);
    const orderLiteral = order.map(n => `'${n}'`).join(', ');
    return [
        ...importLines,
        ``,
        `export const ModuleGraph = {`,
        ...tableEntries,
        `} as const;`,
        ``,
        `export type ModuleName = keyof typeof ModuleGraph;`,
        ``,
        `export const TopologicalOrder: readonly ModuleName[] = [${orderLiteral}];`,
        ``,
    ].join('\n');
}
function detectCycle(modules) {
    const byName = new Map(modules.map(m => [m.args.name, m]));
    const colour = new Map();
    for (const m of modules)
        colour.set(m.args.name, 'white');
    const stack = [];
    function visit(name) {
        const c = colour.get(name);
        if (c === 'black')
            return null;
        if (c === 'grey')
            return [...stack, name];
        colour.set(name, 'grey');
        stack.push(name);
        const mod = byName.get(name);
        if (mod) {
            for (const dep of mod.requires) {
                if (!byName.has(dep))
                    continue; // external dep — ignore
                const found = visit(dep);
                if (found)
                    return found;
            }
        }
        stack.pop();
        colour.set(name, 'black');
        return null;
    }
    for (const m of modules) {
        const cycle = visit(m.args.name);
        if (cycle)
            return cycle;
    }
    return null;
}
function topologicalOrder(modules) {
    const byName = new Map(modules.map(m => [m.args.name, m]));
    const visited = new Set();
    const out = [];
    function visit(name) {
        if (visited.has(name))
            return;
        visited.add(name);
        const mod = byName.get(name);
        if (mod) {
            for (const dep of mod.requires) {
                if (byName.has(dep))
                    visit(dep);
            }
        }
        out.push(name);
    }
    for (const m of modules)
        visit(m.args.name);
    return out;
}
function quoteKey(name) {
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : `'${name}'`;
}
//# sourceMappingURL=80-module-wiring.js.map