import { withBanner, } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Stage 99 — Aggregate every `*.generated.ts` sibling into a single
 * `index.generated.ts` barrel. Lex-sorts last so it sees every prior
 * stage's emissions in the current iteration; will re-emit in iteration
 * 1 to absorb the registry produced by `00-entity.registry`.
 */
export class IndexBarrelGenerator {
    id = '99-index.barrel';
    async execute(ctx) {
        const diagnostics = [];
        const outDirPosix = ctx.outDir.replace(/\\/g, '/');
        const stems = [];
        for (const sf of ctx.project.getSourceFiles()) {
            const filePath = sf.getFilePath().replace(/\\/g, '/');
            if (!filePath.startsWith(outDirPosix))
                continue;
            const base = sf.getBaseName();
            if (!base.endsWith('.generated.ts'))
                continue;
            if (base === 'index.generated.ts')
                continue;
            stems.push(base.replace(/\.ts$/, ''));
        }
        if (stems.length === 0) {
            return { emittedSomething: false, diagnostics };
        }
        const sortedStems = [...stems].sort();
        const body = sortedStems.map(stem => `export * from './${stem}.js';`).join('\n') + '\n';
        const r = ctx.virtFs.addSource({
            relPath: 'index.generated.ts',
            contents: withBanner(body, { producerId: this.id }),
            producerId: this.id,
        });
        if (r.diagnostics)
            diagnostics.push(...r.diagnostics);
        return { emittedSomething: r.newOrChanged, diagnostics };
    }
}
//# sourceMappingURL=99-index-barrel.js.map