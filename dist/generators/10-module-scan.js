import { withBanner, } from '@frenchexdev/ts-codegen-pipeline';
import { scanModules } from './shared/scan-modules.js';
/**
 * Stage 10 — Per `@Module`, emit `<ClassName>.module.generated.ts` carrying
 * a typed manifest with `name`, `version`, `provides[]`, `requires[]` and
 * derived `<Module>ProvidedKinds` / `<Module>RequiredKinds` literal-union
 * types. Pure scan: no virtFS reads, emits at iteration 0.
 */
export class ModuleScanGenerator {
    id = '10-module.scan';
    async execute(ctx) {
        const diagnostics = [];
        let emittedSomething = false;
        for (const mod of scanModules(ctx.project)) {
            const body = renderModuleManifest(mod);
            const r = ctx.virtFs.addSource({
                relPath: `${mod.className}.module.generated.ts`,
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
function renderModuleManifest(mod) {
    const { className, args, provides, requires } = mod;
    const providesLiteral = provides.length === 0 ? '[] as const' : `[${provides.map(p => `'${p}'`).join(', ')}] as const`;
    const requiresLiteral = requires.length === 0 ? '[] as const' : `[${requires.map(r => `'${r}'`).join(', ')}] as const`;
    const providedType = provides.length === 0 ? 'never' : `typeof ${className}Manifest.provides[number]`;
    const requiredType = requires.length === 0 ? 'never' : `typeof ${className}Manifest.requires[number]`;
    return [
        `export const ${className}Manifest = {`,
        `  name: '${args.name}',`,
        `  version: '${args.version}',`,
        `  provides: ${providesLiteral},`,
        `  requires: ${requiresLiteral},`,
        `} as const;`,
        ``,
        `export type ${className}ProvidedKinds = ${providedType};`,
        `export type ${className}RequiredKinds = ${requiredType};`,
        ``,
    ].join('\n');
}
//# sourceMappingURL=10-module-scan.js.map