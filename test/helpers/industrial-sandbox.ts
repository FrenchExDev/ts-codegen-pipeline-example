import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import type { SourceGenConfig, SourceGenerator } from '@frenchexdev/ts-codegen-pipeline';
import { EntityRegistryGenerator } from '../../src/generators/00-entity-registry.js';
import { ModuleScanGenerator } from '../../src/generators/10-module-scan.js';
import { EntityRepositoryGenerator } from '../../src/generators/20-entity-repository.js';
import { EntityDtoGenerator } from '../../src/generators/30-entity-dto.js';
import { FsmStatesGenerator } from '../../src/generators/40-fsm-states.js';
import { EntityMapperGenerator } from '../../src/generators/50-entity-mapper.js';
import { EntityValidatorGenerator } from '../../src/generators/60-entity-validator.js';
import { FsmDispatcherGenerator } from '../../src/generators/70-fsm-dispatcher.js';
import { ModuleWiringGenerator } from '../../src/generators/80-module-wiring.js';
import { IndexBarrelGenerator } from '../../src/generators/99-index-barrel.js';

export interface IndustrialSandbox {
  readonly root: string;
  readonly tsconfigPath: string;
  readonly outDir: string;
  readonly cfg: SourceGenConfig;
  cleanup(): void;
}

export interface SandboxOptions {
  /** Override the generator list. Defaults to all 10 production stages. */
  readonly generators?: readonly SourceGenerator[];
  /** Skip default inputs (entities/fsm/module). Useful for empty-pipeline tests. */
  readonly omitDefaultInputs?: boolean;
  /** Extra source files to write under `<root>/src/`, keyed by relative path. */
  readonly extraSources?: Readonly<Record<string, string>>;
}

const ATTRIBUTES_TS = [
  `type AnyDecorator = ClassDecorator & MethodDecorator & PropertyDecorator;`,
  `const NO_OP: AnyDecorator = ((..._: unknown[]) => {}) as AnyDecorator;`,
  `export interface EntityArgs { readonly kind: 'entity'; readonly name: string; readonly table: string; readonly module: string; readonly lifecycle?: string; }`,
  `export interface FieldArgs { readonly kind: 'field'; readonly name: string; readonly type: 'string' | 'number' | 'date' | 'boolean'; readonly pk?: boolean; readonly unique?: boolean; readonly ref?: string; readonly stateOf?: string; }`,
  `export interface ModuleArgs { readonly kind: 'module'; readonly name: string; readonly version: string; }`,
  `export interface ProvidesArgs { readonly kind: 'provides'; readonly items: readonly string[]; }`,
  `export interface RequiresArgs { readonly kind: 'requires'; readonly modules: readonly string[]; }`,
  `export interface StateMachineArgs { readonly kind: 'fsm'; readonly name: string; readonly entity: string; }`,
  `export interface StateArgs { readonly kind: 'state'; readonly name: string; readonly initial?: boolean; readonly terminal?: boolean; }`,
  `export interface TransitionArgs { readonly kind: 'transition'; readonly from: string; readonly to: string; readonly via: string; }`,
  `export function Entity(_args: EntityArgs): AnyDecorator { return NO_OP; }`,
  `export function Field(_args: FieldArgs): AnyDecorator { return NO_OP; }`,
  `export function Module(_args: ModuleArgs): AnyDecorator { return NO_OP; }`,
  `export function Provides(_args: ProvidesArgs): AnyDecorator { return NO_OP; }`,
  `export function Requires(_args: RequiresArgs): AnyDecorator { return NO_OP; }`,
  `export function StateMachine(_args: StateMachineArgs): AnyDecorator { return NO_OP; }`,
  `export function State(_args: StateArgs): AnyDecorator { return NO_OP; }`,
  `export function Transition(_args: TransitionArgs): AnyDecorator { return NO_OP; }`,
  ``,
].join('\n');

const RUNTIME_TYPES_TS = [
  `export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;`,
  `export type Branded<T, B extends string> = T & { readonly __brand: B };`,
  `export type EntityId<K extends string> = Branded<\`\${K}_\${string}\`, K>;`,
  `export interface Repository<E, Id> {`,
  `  findById(id: Id): Promise<E | null>;`,
  `  save(entity: E): Promise<void>;`,
  `  delete(id: Id): Promise<void>;`,
  `}`,
  `export interface Mapper<E, DTO> {`,
  `  toDto(entity: E): DTO;`,
  `  fromDto(dto: DTO): E;`,
  `}`,
  `export interface Validator<T> {`,
  `  parse(input: unknown): T;`,
  `  safeParse(input: unknown): { ok: true; value: T } | { ok: false; errors: readonly string[] };`,
  `}`,
  ``,
].join('\n');

export const DEFAULT_INPUT_FILES: Readonly<Record<string, string>> = {
  'entities/user.entity.ts': [
    `import { Entity, Field } from '../attributes.js';`,
    `@Entity({ kind: 'entity', name: 'user', table: 'users', module: 'shop' })`,
    `export class User {`,
    `  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })`,
    `  id!: string;`,
    `  @Field({ kind: 'field', name: 'email', type: 'string', unique: true })`,
    `  email!: string;`,
    `  @Field({ kind: 'field', name: 'createdAt', type: 'date' })`,
    `  createdAt!: Date;`,
    `}`,
    ``,
  ].join('\n'),
  'entities/order.entity.ts': [
    `import { Entity, Field } from '../attributes.js';`,
    `@Entity({ kind: 'entity', name: 'order', table: 'orders', module: 'shop', lifecycle: 'OrderFsm' })`,
    `export class Order {`,
    `  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })`,
    `  id!: string;`,
    `  @Field({ kind: 'field', name: 'userId', type: 'string', ref: 'user' })`,
    `  userId!: string;`,
    `  @Field({ kind: 'field', name: 'total', type: 'number' })`,
    `  total!: number;`,
    `  @Field({ kind: 'field', name: 'status', type: 'string', stateOf: 'OrderFsm' })`,
    `  status!: string;`,
    `}`,
    ``,
  ].join('\n'),
  'entities/product.entity.ts': [
    `import { Entity, Field } from '../attributes.js';`,
    `@Entity({ kind: 'entity', name: 'product', table: 'products', module: 'shop' })`,
    `export class Product {`,
    `  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })`,
    `  id!: string;`,
    `  @Field({ kind: 'field', name: 'name', type: 'string' })`,
    `  name!: string;`,
    `  @Field({ kind: 'field', name: 'price', type: 'number' })`,
    `  price!: number;`,
    `}`,
    ``,
  ].join('\n'),
  'fsm/order-fsm.ts': [
    `import { StateMachine, State, Transition } from '../attributes.js';`,
    `@StateMachine({ kind: 'fsm', name: 'OrderFsm', entity: 'order' })`,
    `export class OrderFsm {`,
    `  @State({ kind: 'state', name: 'pending', initial: true }) pending!: never;`,
    `  @State({ kind: 'state', name: 'paid' }) paid!: never;`,
    `  @State({ kind: 'state', name: 'shipped', terminal: true }) shipped!: never;`,
    `  @Transition({ kind: 'transition', from: 'pending', to: 'paid', via: 'pay' })`,
    `  pay(_amount: number): void {}`,
    `  @Transition({ kind: 'transition', from: 'paid', to: 'shipped', via: 'ship' })`,
    `  ship(): void {}`,
    `}`,
    ``,
  ].join('\n'),
  'modules/shop.module.ts': [
    `import { Module, Provides, Requires } from '../attributes.js';`,
    `@Module({ kind: 'module', name: 'shop', version: '1.0.0' })`,
    `@Provides({ kind: 'provides', items: ['User', 'Order', 'Product'] })`,
    `@Requires({ kind: 'requires', modules: ['Notification'] })`,
    `export class ShopModule {}`,
    ``,
  ].join('\n'),
};

export const DEFAULT_GENERATORS: readonly SourceGenerator[] = [
  new EntityRegistryGenerator(),
  new ModuleScanGenerator(),
  new EntityRepositoryGenerator(),
  new EntityDtoGenerator(),
  new FsmStatesGenerator(),
  new EntityMapperGenerator(),
  new EntityValidatorGenerator(),
  new FsmDispatcherGenerator(),
  new ModuleWiringGenerator(),
  new IndexBarrelGenerator(),
];

export function makeIndustrialSandbox(opts: SandboxOptions = {}): IndustrialSandbox {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sge-industrial-'));
  const tsconfigPath = path.join(root, 'tsconfig.json');
  fs.writeFileSync(
    tsconfigPath,
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        strict: true,
        experimentalDecorators: true,
        skipLibCheck: true,
      },
      include: ['src/**/*.ts', 'generated/**/*.ts'],
    }),
  );
  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  fs.mkdirSync(path.join(root, 'src', 'runtime'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src', 'attributes.ts'), ATTRIBUTES_TS);
  fs.writeFileSync(path.join(root, 'src', 'runtime', 'types.ts'), RUNTIME_TYPES_TS);

  const sources: Record<string, string> = {
    ...(opts.omitDefaultInputs ? {} : DEFAULT_INPUT_FILES),
    ...(opts.extraSources ?? {}),
  };
  for (const [relPath, contents] of Object.entries(sources)) {
    const abs = path.join(root, 'src', relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, contents);
  }

  return {
    root,
    tsconfigPath,
    outDir: path.join(root, 'generated'),
    cfg: {
      tsconfigPath,
      consumerPackageRoot: root,
      generators: opts.generators ? [...opts.generators] : [...DEFAULT_GENERATORS],
    },
    cleanup() {
      fs.rmSync(root, { recursive: true, force: true });
    },
  };
}

export function readGenerated(outDir: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!fs.existsSync(outDir)) return out;
  for (const f of fs.readdirSync(outDir).sort()) {
    out[f] = fs.readFileSync(path.join(outDir, f), 'utf8');
  }
  return out;
}
