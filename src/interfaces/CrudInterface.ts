export interface CrudInterface<T extends {id: number}> {
    getAll(): Array<T>;
    getById(id: number): T | null;
    add(entity: Omit<T, 'id'>): T | null;
    update(id: number, entityUpdate: Partial<Omit<T, 'id'>>): T | null;
    delete(id: number): T | null;
}
