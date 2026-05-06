import { Project, ScriptTarget, ModuleKind, ModuleResolutionKind } from 'ts-morph';

/**
 * Build an isolated ts-morph Project from in-memory string contents — no
 * disk I/O. Used by unit-level tests of scan helpers and individual
 * generators when full sandbox/runFixpoint plumbing is overkill.
 */
export function makeInMemoryProject(files: Readonly<Record<string, string>>): Project {
  const project = new Project({
    useInMemoryFileSystem: true,
    compilerOptions: {
      target: ScriptTarget.ES2022,
      module: ModuleKind.ESNext,
      moduleResolution: ModuleResolutionKind.Bundler,
      strict: true,
      experimentalDecorators: true,
      skipLibCheck: true,
    },
  });
  for (const [filePath, contents] of Object.entries(files)) {
    project.createSourceFile(filePath, contents);
  }
  return project;
}

export const ATTRIBUTES_INLINE = [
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
