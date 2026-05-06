import { findDecorated } from '@frenchexdev/ts-codegen-pipeline';
import type { Project } from 'ts-morph';
import type { ModuleArgs, ProvidesArgs, RequiresArgs } from '../../attributes.js';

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
export function scanModules(project: Project): readonly ScannedModule[] {
  const providesByClass = new Map<unknown, string[]>();
  for (const hit of findDecorated(project, 'Provides')) {
    if (hit.target.kind !== 'class') continue;
    const args = hit.args as Partial<ProvidesArgs> & { kind: string };
    if (args.kind !== 'provides' || !Array.isArray(args.items)) continue;
    const list = providesByClass.get(hit.target.node) ?? [];
    list.push(...args.items);
    providesByClass.set(hit.target.node, list);
  }

  const requiresByClass = new Map<unknown, string[]>();
  for (const hit of findDecorated(project, 'Requires')) {
    if (hit.target.kind !== 'class') continue;
    const args = hit.args as Partial<RequiresArgs> & { kind: string };
    if (args.kind !== 'requires' || !Array.isArray(args.modules)) continue;
    const list = requiresByClass.get(hit.target.node) ?? [];
    list.push(...args.modules);
    requiresByClass.set(hit.target.node, list);
  }

  const out: ScannedModule[] = [];
  for (const hit of findDecorated(project, 'Module')) {
    if (hit.target.kind !== 'class') continue;
    const args = hit.args as Partial<ModuleArgs> & { kind: string };
    if (args.kind !== 'module' || typeof args.name !== 'string' || typeof args.version !== 'string') continue;
    const cls = hit.target.node;
    const className = cls.getName();
    if (!className) continue;
    out.push({
      className,
      args: args as ModuleArgs,
      provides: [...(providesByClass.get(cls) ?? [])].sort(),
      requires: [...(requiresByClass.get(cls) ?? [])].sort(),
      sourceFilePath: cls.getSourceFile().getFilePath(),
    });
  }
  out.sort((a, b) => a.args.name.localeCompare(b.args.name));
  return out;
}
