import type {CrudInterface} from "../interfaces/CrudInterface.js"
import type {Guest} from "../model/guest.js"
import type {Reservation} from "../model/reservation.js"
import {normalizeGuest} from "../utils/normalization.js"

export class GuestService implements CrudInterface<Guest> {
    constructor(
        private guestRepository: CrudInterface<Guest>,
        private reservationRepository: CrudInterface<Reservation>) {}

    getAll(): Array<Guest> {
        return this.guestRepository.getAll()
    }

    getById(id: number): Guest | null {
        return this.guestRepository.getById(id)
    }

    add(guest: Omit<Guest, 'id'>): Guest | null {
        const newGuest = normalizeGuest(guest)
        if (this.guestRepository.getAll().some(otherGuest => otherGuest.email === newGuest.email)) {
            return null
        }

        return this.guestRepository.add(newGuest)
    }

    update(id: number, guestUpdate: Partial<Omit<Guest, 'id'>>): Guest | null {
        const normUpdate = normalizeGuest(guestUpdate)
        if ('email' in normUpdate && this.guestRepository.getAll().some(
                otherGuest => id !== otherGuest.id && otherGuest.email === normUpdate.email)) {
            return null
        }
        return this.guestRepository.update(id, normUpdate)
    }

    delete(id: number): Guest | null {
        if (this.reservationRepository.getAll().some(res => res.guestId === id)) {
            return null
        }
        return this.guestRepository.delete(id)
    }
}