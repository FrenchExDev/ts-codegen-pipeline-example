# @frenchexdev/sourcegen-example

Industrial-grade end-to-end demo of [`@frenchexdev/ts-codegen-pipeline`](../ts-codegen-pipeline): a 10-stage Roslyn-style codegen pipeline that **weaves three decorator families** (Module × Entity × StateMachine) and reaches a **3-iteration fixpoint** on real disk.

## What this demonstrates

The input is a small e-commerce vertical slice: 1 module (`ShopModule`), 3 entities (`User` / `Order` / `Product`), 1 FSM (`OrderFsm`).

```ts
@Module({ kind: 'module', name: 'shop', version: '1.0.0' })
@Provides({ kind: 'provides', items: ['User', 'Order', 'Product'] })
@Requires({ kind: 'requires', modules: ['Notification'] })
class ShopModule {}

@Entity({ kind: 'entity', name: 'order', table: 'orders', module: 'shop', lifecycle: 'OrderFsm' })
class Order {
  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })            id!: string;
  @Field({ kind: 'field', name: 'status', type: 'string', stateOf: 'OrderFsm' }) status!: string;
  /* ... */
}

@StateMachine({ kind: 'fsm', name: 'OrderFsm', entity: 'order' })
class OrderFsm {
  @State({ kind: 'state', name: 'pending', initial: true })  pending!: never;
  @State({ kind: 'state', name: 'paid' })                    paid!: never;
  @State({ kind: 'state', name: 'shipped', terminal: true }) shipped!: never;
  @Transition({ kind: 'transition', from: 'pending', to: 'paid', via: 'pay' }) pay(amount: number): void {}
}
```

## The 10-stage pipeline

| #  | Producer ID            | Reads virtFS         | Emits                                  | Iter |
|----|------------------------|----------------------|----------------------------------------|:----:|
| 0  | `00-entity.registry`   | repository.gen.ts    | `entity-registry.generated.ts`         | **1** (backward edge) |
| 1  | `10-module.scan`       | —                    | `<M>.module.generated.ts`              | 0 |
| 2  | `20-entity.repository` | —                    | `<E>.repository.generated.ts`          | 0 |
| 3  | `30-entity.dto`        | —                    | `<E>.dto.generated.ts`                 | 0 |
| 4  | `40-fsm.states`        | —                    | `<F>.states.generated.ts`              | 0 |
| 5  | `50-entity.mapper`     | dto                  | `<E>.mapper.generated.ts`              | 0 |
| 6  | `60-entity.validator`  | dto + fsm states     | `<E>.validator.generated.ts`           | 0 |
| 7  | `70-fsm.dispatcher`    | fsm states           | `<F>.dispatcher.generated.ts`          | 0 |
| 8  | `80-module.wiring`     | module manifests     | `wiring.generated.ts`                  | 0 |
| 9  | `99-index.barrel`      | all `*.generated.ts` | `index.generated.ts`                   | 0 (re-emits iter 1 to absorb registry) |

The `00-entity.registry` stage lex-sorts before `20-entity.repository`. On iteration 0 it sees no repositories; on iteration 1 it sees the iter-0 emissions and emits. Iteration 2 is the convergence no-op. **`outcome.iterations === 3`.**

## Type-level constructs emitted

- DTOs use `DistributiveOmit` + `Branded<T, B>` + `EntityId<K>`
- FSM transitions are a discriminated union `{ from; to; via; payload }`
- Dispatchers infer their target via `Extract<Transition, { via: E }>['to']`
- The registry exposes `RepositoryFor<K extends EntityKind>` / `KeyFor<K>` conditional types

See [src/runtime/types.ts](src/runtime/types.ts) and any `*.generated.ts` after a run.

## Run it

```bash
npx pnpm install
cd packages/sourcegen-example

# one shot — generate + commit
npx tsx ../ts-codegen-pipeline/src/bin/sourcegen.ts run --config sourcegen.config.ts

# in-memory verify (no commit) — reports drift / hand-edits
npx tsx ../ts-codegen-pipeline/src/bin/sourcegen.ts verify --config sourcegen.config.ts

# tests (22 ACs across 5 Features)
npx vitest run --coverage
```

## Acceptance criteria coverage

5 `Feature` classes / 5 `Requirement` classes / 22 ACs in [requirements/](requirements/), verified by 5 test files in [test/unit/](test/unit/):

- `SGE-INDUSTRIAL-WEAVING` — fixpoint convergence in 3 iterations, decorator scan exhaustivity, backward edge handoff, empty-input handling
- `SGE-ENTITY-SCAFFOLDING` — Repo + DTO + Mapper + Validator quadruple per `@Entity`
- `SGE-FSM-TYPED-DISPATCH` — state-union, discriminated transition graph, type-safe dispatcher, dangling-lifecycle warning
- `SGE-MODULE-WIRING` — provides/requires resolution, cycle detection, type-soundness
- `SGE-DETERMINISM-VERIFIABILITY` — 5-run byte-identity, verify-mode, hand-edit detection, prune-on-delete, conflict detection (SG0020), `tsc --noEmit` on outDir

## See also

- [@frenchexdev/ts-codegen-pipeline](../ts-codegen-pipeline) — the engine (virtFS + fixpoint runner + ts-morph scanners)
- [@frenchexdev/requirements-core](../requirements-core) — the `Feature` / `Requirement` / `@Verifies` framework dog-fooded by the test suite
