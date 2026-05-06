/**
 * Decorator family for the industrial-grade weaving demo.
 *
 * All decorators carry a mandatory `kind: '<name>'` discriminator: the
 * underlying `parseDecoratorArgs` of `@frenchexdev/ts-codegen-pipeline`
 * requires it. We embrace the constraint as a tagged-union DSL trait —
 * scanners route on `kind` rather than re-parsing argument shapes.
 *
 * No runtime behaviour: every decorator returns a no-op, only the AST
 * scan consumes them.
 */
type AnyDecorator = ClassDecorator & MethodDecorator & PropertyDecorator;
export interface EntityArgs {
    readonly kind: 'entity';
    readonly name: string;
    readonly table: string;
    readonly module: string;
    readonly lifecycle?: string;
}
export interface FieldArgs {
    readonly kind: 'field';
    readonly name: string;
    readonly type: 'string' | 'number' | 'date' | 'boolean';
    readonly pk?: boolean;
    readonly unique?: boolean;
    readonly ref?: string;
    readonly stateOf?: string;
}
export declare function Entity(_args: EntityArgs): AnyDecorator;
export declare function Field(_args: FieldArgs): AnyDecorator;
export interface ModuleArgs {
    readonly kind: 'module';
    readonly name: string;
    readonly version: string;
}
export interface ProvidesArgs {
    readonly kind: 'provides';
    readonly items: readonly string[];
}
export interface RequiresArgs {
    readonly kind: 'requires';
    readonly modules: readonly string[];
}
export declare function Module(_args: ModuleArgs): AnyDecorator;
export declare function Provides(_args: ProvidesArgs): AnyDecorator;
export declare function Requires(_args: RequiresArgs): AnyDecorator;
export interface StateMachineArgs {
    readonly kind: 'fsm';
    readonly name: string;
    readonly entity: string;
}
export interface StateArgs {
    readonly kind: 'state';
    readonly name: string;
    readonly initial?: boolean;
    readonly terminal?: boolean;
}
export interface TransitionArgs {
    readonly kind: 'transition';
    readonly from: string;
    readonly to: string;
    readonly via: string;
}
export declare function StateMachine(_args: StateMachineArgs): AnyDecorator;
export declare function State(_args: StateArgs): AnyDecorator;
export declare function Transition(_args: TransitionArgs): AnyDecorator;
export {};
//# sourceMappingURL=attributes.d.ts.map