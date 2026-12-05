import type {CrudInterface, ServiceResult} from "../interfaces/CrudInterface.js"
import type {Guest} from "../model/guest.js"
import type {Reservation} from "../model/reservation.js"
import type {RepositoryError} from "../repositories/InMemoryRepository.js"
import {normalizeGuest} from "../utils/normalization.js"
import {appEvents} from "../events/events.js"

export type GuestError = RepositoryError | 'GUEST_EMAIL_CONFLICT' | 'GUEST_HAS_RESERVATIONS'

export class GuestService implements CrudInterface<Guest, GuestError> {
    constructor(
        private guestRepository: CrudInterface<Guest, RepositoryError>,
        private reservationRepository: CrudInterface<Reservation, RepositoryError>) {}

    getAll(): Array<Guest> {
        return this.guestRepository.getAll()
    }

    getById(id: number): Guest | null {
        return this.guestRepository.getById(id)
    }

    add(guest: Omit<Guest, 'id'>): ServiceResult<Guest, GuestError> {
        const newGuest = normalizeGuest(guest)
        if (this.guestRepository.getAll().some(otherGuest => otherGuest.email === newGuest.email)) {
            return {ok: false, code: 'GUEST_EMAIL_CONFLICT'}
        }
        const serviceResult = this.guestRepository.add(newGuest)
        if (serviceResult.ok) appEvents.emit('guest:created', {...serviceResult.value})
        return serviceResult
    }

    update(id: number, guestUpdate: Partial<Omit<Guest, 'id'>>): ServiceResult<Guest, GuestError> {
        const previous = this.guestRepository.getById(id)
        if (!previous) {
            return {ok: false, code: 'ENTITY_NOT_FOUND'}
        }
        const normUpdate = normalizeGuest(guestUpdate)
        if ('email' in normUpdate && this.guestRepository.getAll().some(
                otherGuest => id !== otherGuest.id && otherGuest.email === normUpdate.email)) {
            return {ok: false, code: 'GUEST_EMAIL_CONFLICT'}
        }
        const serviceResult = this.guestRepository.update(id, normUpdate)
        if (serviceResult.ok) appEvents.emit('guest:updated', {previous: {...previous}, current: {...serviceResult.value}})
        return serviceResult
    }

    delete(id: number): ServiceResult<Guest, GuestError> {
        if (this.reservationRepository.getAll().some(res => res.guestId === id)) {
            return {ok: false, code: 'GUEST_HAS_RESERVATIONS'}
        }
        const serviceResult = this.guestRepository.delete(id)
        if (serviceResult.ok) appEvents.emit('guest:deleted', {...serviceResult.value})
        return serviceResult
    }
}