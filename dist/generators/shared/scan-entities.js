import { findDecorated } from '@frenchexdev/ts-codegen-pipeline';
/**
 * Returns every class decorated with `@Entity({kind:'entity',...})`,
 * paired with its `@Field({kind:'field',...})`-decorated properties.
 * Output is deterministic: entities sorted alphabetically by class name,
 * fields preserved in declaration order (PK convention puts pk first).
 */
export function scanEntities(project) {
    const fieldHitsByOwnerClass = new Map();
    for (const hit of findDecorated(project, 'Field')) {
        if (hit.target.kind !== 'property')
            continue;
        const args = hit.args;
        if (args.kind !== 'field' || typeof args.name !== 'string' || typeof args.type !== 'string')
            continue;
        const owner = hit.target.owner;
        const list = fieldHitsByOwnerClass.get(owner) ?? [];
        list.push({
            propertyName: hit.target.node.getName(),
            args: args,
        });
        fieldHitsByOwnerClass.set(owner, list);
    }
    const out = [];
    for (const hit of findDecorated(project, 'Entity')) {
        if (hit.target.kind !== 'class')
            continue;
        const args = hit.args;
        if (args.kind !== 'entity' || typeof args.name !== 'string')
            continue;
        const cls = hit.target.node;
        const className = cls.getName();
        if (!className)
            continue;
        out.push({
            className,
            args: args,
            fields: fieldHitsByOwnerClass.get(cls) ?? [],
            sourceFilePath: cls.getSourceFile().getFilePath(),
        });
    }
    out.sort((a, b) => a.className.localeCompare(b.className));
    return out;
}
//# sourceMappingURL=scan-entities.js.map