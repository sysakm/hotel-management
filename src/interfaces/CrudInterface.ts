export type ServiceResult<T, ErrorCode extends string> =
    | {ok: true, value: T}
    | {ok: false, code: ErrorCode}

export interface CrudInterface<
    T extends {id: number},
    ErrorCode extends string,
    CreateInput = Omit<T, 'id'>,
    UpdateInput = Partial<Omit<T, 'id'>>,
> {
    getAll(): Array<T>;
    getById(id: number): T | null;
    add(entity: CreateInput): ServiceResult<T, ErrorCode>;
    update(id: number, entityUpdate: UpdateInput): ServiceResult<T, ErrorCode>;
    delete(id: number): ServiceResult<T, ErrorCode>;
}
