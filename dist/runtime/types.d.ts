/**
 * Hand-written runtime types referenced by every generated artefact.
 * Kept minimal and stable: generators emit text that imports from here,
 * so changes to this file ripple across all *.generated.ts.
 */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type Branded<T, B extends string> = T & {
    readonly __brand: B;
};
export type EntityId<K extends string> = Branded<`${K}_${string}`, K>;
export interface Repository<E, Id> {
    findById(id: Id): Promise<E | null>;
    save(entity: E): Promise<void>;
    delete(id: Id): Promise<void>;
}
export interface Mapper<E, DTO> {
    toDto(entity: E): DTO;
    fromDto(dto: DTO): E;
}
export interface Validator<T> {
    parse(input: unknown): T;
    safeParse(input: unknown): {
        ok: true;
        value: T;
    } | {
        ok: false;
        errors: readonly string[];
    };
}
//# sourceMappingURL=types.d.ts.map