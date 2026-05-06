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
export declare function scanEntities(project: Project): readonly ScannedEntity[];
//# sourceMappingURL=scan-entities.d.ts.map