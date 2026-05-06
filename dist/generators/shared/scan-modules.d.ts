import type { Project } from 'ts-morph';
import type { ModuleArgs } from '../../attributes.js';
export interface ScannedModule {
    readonly className: string;
    readonly args: ModuleArgs;
    readonly provides: readonly string[];
    readonly requires: readonly string[];
    readonly sourceFilePath: string;
}
/**
 * Returns every class decorated with `@Module({kind:'module',...})`,
 * paired with the items aggregated from all `@Provides({kind:'provides',...})`
 * and modules from `@Requires({kind:'requires',...})` decorators on the same
 * class. Stacking is supported (multiple @Provides on one class merge).
 * Output is deterministic: modules sorted by `args.name`.
 */
export declare function scanModules(project: Project): readonly ScannedModule[];
//# sourceMappingURL=scan-modules.d.ts.map