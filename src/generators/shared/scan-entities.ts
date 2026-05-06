import { findDecorated } from '@frenchexdev/ts-codegen-pipeline';
import type { Project } from 'ts-morph';
import type { EntityArgs, FieldArgs } from '../../attributes.js';

export interface ScannedField {
  readonly propertyName: string;
  readonly args: FieldArgs;
}

export interface ScannedEntity {
  readonly className: string;
  readonly args: EntityArgs;
  readonly fields: readonly ScannedField[];
  readonly sourceFilePath: string;
}

/**
 * Returns every class decorated with `@Entity({kind:'entity',...})`,
 * paired with its `@Field({kind:'field',...})`-decorated properties.
 * Output is deterministic: entities sorted alphabetically by class name,
 * fields preserved in declaration order (PK convention puts pk first).
 */
export function scanEntities(project: Project): readonly ScannedEntity[] {
  const fieldHitsByOwnerClass = new Map<unknown, ScannedField[]>();
  for (const hit of findDecorated(project, 'Field')) {
    if (hit.target.kind !== 'property') continue;
    const args = hit.args as Partial<FieldArgs> & { kind: string };
    if (args.kind !== 'field' || typeof args.name !== 'string' || typeof args.type !== 'string') continue;
    const owner = hit.target.owner;
    const list = fieldHitsByOwnerClass.get(owner) ?? [];
    list.push({
      propertyName: hit.target.node.getName(),
      args: args as FieldArgs,
    });
    fieldHitsByOwnerClass.set(owner, list);
  }

  const out: ScannedEntity[] = [];
  for (const hit of findDecorated(project, 'Entity')) {
    if (hit.target.kind !== 'class') continue;
    const args = hit.args as Partial<EntityArgs> & { kind: string };
    if (args.kind !== 'entity' || typeof args.name !== 'string') continue;
    const cls = hit.target.node;
    const className = cls.getName();
    if (!className) continue;
    out.push({
      className,
      args: args as EntityArgs,
      fields: fieldHitsByOwnerClass.get(cls) ?? [],
      sourceFilePath: cls.getSourceFile().getFilePath(),
    });
  }
  out.sort((a, b) => a.className.localeCompare(b.className));
  return out;
}
