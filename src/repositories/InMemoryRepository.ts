import type {CrudInterface} from '../interfaces/CrudInterface.js'

export class InMemoryRepository<T extends {id: number}> implements CrudInterface<T> {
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

    add(entity: Omit<T, 'id'>): T | null {
        const newId = 1 + Math.max(...this.data.map(entity => entity.id), 0)
        const newEntity = {...entity, id: newId} as T
        this.data.push(newEntity)
        return {...newEntity}
    }

    update(id: number, entityUpdate: Partial<Omit<T, 'id'>>): T | null {
        const index = this.data.findIndex(entity => entity.id === id)
        if (index === -1 || !this.data[index]) return null

        this.data[index] = {...this.data[index], ...entityUpdate, id}
        return {...this.data[index]}
    }

    delete(id: number): T | null {
        const index = this.data.findIndex(entity => entity.id === id)
        if (index === -1) return null

        return this.data.splice(index, 1)[0] ?? null
    }
}