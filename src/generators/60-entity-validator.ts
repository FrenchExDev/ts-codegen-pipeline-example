import {
  withBanner,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { scanEntities, type ScannedEntity, type ScannedField } from './shared/scan-entities.js';
import { scanFsms } from './shared/scan-fsms.js';

/**
 * Stage 60 — Per `@Entity`, emit `<ClassName>.validator.generated.ts`
 * carrying a typed `<E>Validated` shape and a `<E>Validator extends
 * Validator<<E>Validated>` interface. Fields marked `stateOf: '<Fsm>'`
 * are narrowed to the FSM's `<Prefix>State` literal-union by importing
 * from the FSM states file (read from virtFS — skipped until present).
 *
 * Dangling references — `@Entity({lifecycle:'X'})` or `@Field({stateOf:'X'})`
 * pointing to no FSM in the project — surface as `SG-DANGLING-LIFECYCLE` /
 * `SG-DANGLING-STATEOF` info-severity diagnostics. The dangling fields fall
 * back to the plain field type; the run keeps going.
 */
export class EntityValidatorGenerator implements SourceGenerator {
  readonly id = '60-entity.validator';

  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const diagnostics: Diagnostic[] = [];
    let emittedSomething = false;

    const entities = scanEntities(ctx.project);
    const fsms = scanFsms(ctx.project);
    const knownFsmRefs = new Set<string>();
    for (const f of fsms) {
      knownFsmRefs.add(f.className);
      knownFsmRefs.add(f.args.name);
    }

    for (const entity of entities) {
      const dtoRel = `${entity.className}.dto.generated.ts`;
      if (!ctx.virtFs.has(dtoRel)) continue;

      if (typeof entity.args.lifecycle === 'string' && !knownFsmRefs.has(entity.args.lifecycle)) {
        diagnostics.push({
          severity: 'info',
          code: 'SG-DANGLING-LIFECYCLE',
          message: `DanglingLifecycle: @Entity '${entity.className}' references missing FSM '${entity.args.lifecycle}'`,
          producerId: this.id,
          file: entity.sourceFilePath,
        });
      }

      const allFsmDeps = collectFsmDeps(entity);
      const liveFsmDeps: FsmDep[] = [];
      for (const dep of allFsmDeps) {
        if (knownFsmRefs.has(dep.fsmClassName)) {
          if (!ctx.virtFs.has(dep.statesRel)) {
            // FSM exists but its states module hasn't landed yet — wait next iter.
            return { emittedSomething, diagnostics };
          }
          liveFsmDeps.push(dep);
        } else {
          diagnostics.push({
            severity: 'info',
            code: 'SG-DANGLING-STATEOF',
            message: `DanglingStateOf: @Field stateOf references missing FSM '${dep.fsmClassName}' on entity '${entity.className}'`,
            producerId: this.id,
            file: entity.sourceFilePath,
          });
        }
      }

      const body = renderValidator(entity, liveFsmDeps);
      const r = ctx.virtFs.addSource({
        relPath: `${entity.className}.validator.generated.ts`,
        contents: withBanner(body, { producerId: this.id }),
        producerId: this.id,
      });
      if (r.newOrChanged) emittedSomething = true;
      if (r.diagnostics) diagnostics.push(...r.diagnostics);
    }

    return { emittedSomething, diagnostics };
  }
}

interface FsmDep {
  readonly fsmClassName: string;
  readonly statePrefix: string;
  readonly statesRel: string;
  readonly fields: readonly ScannedField[];
}

function collectFsmDeps(entity: ScannedEntity): readonly FsmDep[] {
  const fsmFields = entity.fields.filter(f => typeof f.args.stateOf === 'string');
  const byFsm = new Map<string, ScannedField[]>();
  for (const f of fsmFields) {
    const fsmName = f.args.stateOf!;
    const list = byFsm.get(fsmName) ?? [];
    list.push(f);
    byFsm.set(fsmName, list);
  }
  const deps: FsmDep[] = [];
  byFsm.forEach((fields, fsmClassName) => {
    const statePrefix = capitalize(stripFsmSuffix(fsmClassName));
    deps.push({
      fsmClassName,
      statePrefix,
      statesRel: `${fsmClassName}.states.generated.ts`,
      fields,
    });
  });
  return deps;
}

function renderValidator(entity: ScannedEntity, fsmDeps: readonly FsmDep[]): string {
  const { className, args, fields } = entity;
  const kind = args.name;
  const lines: string[] = [];
  lines.push(`import type { Validator, EntityId } from '../src/runtime/types.js';`);
  for (const dep of fsmDeps) {
    lines.push(
      `import type { ${dep.statePrefix}State } from './${dep.fsmClassName}.states.generated.js';`,
    );
  }
  lines.push(``);
  lines.push(`export interface ${className}Validated {`);
  for (const f of fields) {
    lines.push(`  readonly ${f.propertyName}: ${propertyTypeText(f, kind, fsmDeps)};`);
  }
  lines.push(`}`);
  lines.push(``);
  lines.push(`export interface ${className}Validator extends Validator<${className}Validated> {}`);
  lines.push(``);
  return lines.join('\n');
}

function propertyTypeText(
  field: ScannedField,
  ownerKind: string,
  fsmDeps: readonly FsmDep[],
): string {
  if (field.args.pk === true) return `EntityId<'${ownerKind}'>`;
  if (typeof field.args.ref === 'string') return `EntityId<'${field.args.ref}'>`;
  if (typeof field.args.stateOf === 'string') {
    const dep = fsmDeps.find(d => d.fsmClassName === field.args.stateOf);
    if (dep) return `${dep.statePrefix}State`;
  }
  switch (field.args.type) {
    case 'string': return 'string';
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    case 'date': return 'Date';
    default: return 'unknown';
  }
}

function stripFsmSuffix(s: string): string {
  return s.endsWith('Fsm') ? s.slice(0, -3) : s;
}

function capitalize(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}
