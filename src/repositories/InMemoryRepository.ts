import type {CrudInterface, ServiceResult} from '../interfaces/CrudInterface.js'

export type RepositoryError = 'ENTITY_NOT_FOUND'

export class InMemoryRepository<
    T extends {id: number}
> implements CrudInterface<T, RepositoryError> {
    private readonly data: Array<T>

    constructor(initialData?: Array<T>) {
        this.data = initialData?.map(obj => {return {...obj}}) ?? []
    }

    getAll(): Array<T> {
        return this.data.map(entity => {return {...entity}})
    }

    getById(id: number): T | null {
        const entity = this.data.find(entity => entity.id === id)
        return entity ? {...entity} : null
    }

    add(entity: Omit<T, 'id'>): ServiceResult<T, RepositoryError> {
        const newId = 1 + Math.max(...this.data.map(entity => entity.id), 0)
        const newEntity = {...entity, id: newId} as T
        this.data.push(newEntity)
        return {ok: true, value: {...newEntity}}
    }

    update(id: number, entityUpdate: Partial<Omit<T, 'id'>>): ServiceResult<T, RepositoryError> {
        const index = this.data.findIndex(entity => entity.id === id)
        if (index === -1 || !this.data[index]) return {ok: false, code: 'ENTITY_NOT_FOUND'}

        this.data[index] = {...this.data[index], ...entityUpdate, id}
        return {ok: true, value: {...this.data[index]}}
    }

    delete(id: number): ServiceResult<T, RepositoryError> {
        const index = this.data.findIndex(entity => entity.id === id)
        if (index === -1 || !this.data[index]) return {ok: false, code: 'ENTITY_NOT_FOUND'}

        const deletedData =  this.data.splice(index, 1)[0]!
        return {ok: true, value: deletedData}
    }
}