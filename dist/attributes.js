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
const NO_OP = ((..._) => {
    /* marker only — consumed by AST scan */
});
export function Entity(_args) { return NO_OP; }
export function Field(_args) { return NO_OP; }
export function Module(_args) { return NO_OP; }
export function Provides(_args) { return NO_OP; }
export function Requires(_args) { return NO_OP; }
export function StateMachine(_args) { return NO_OP; }
export function State(_args) { return NO_OP; }
export function Transition(_args) { return NO_OP; }
//# sourceMappingURL=attributes.js.map