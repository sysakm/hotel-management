import type {CrudInterface} from "../interfaces/CrudInterface.js";
import type {Room} from "../model/room.js";
import type {Reservation} from "../model/reservation.js";
import type {Guest} from "../model/guest.js";
import {normalizeReservation} from "../utils/normalization.js";
import {isValidDate} from "../utils/validation.js";

export class ReservationService implements CrudInterface<Reservation> {
    constructor(
        private roomRepository: CrudInterface<Room>,
        private guestRepository: CrudInterface<Guest>,
        private reservationRepository: CrudInterface<Reservation>) {}

    isRoomAvailable(roomId: number, checkIn: string, checkOut: string, excludeId?: number): boolean {
        return !this.reservationRepository.getAll().some(reservation => (
            reservation.id !== excludeId &&
            reservation.roomId === roomId &&
            reservation.status !== 'cancelled' && reservation.status !== 'checked-out' &&
            checkOut.localeCompare(reservation.checkIn) > 0 &&
            checkIn.localeCompare(reservation.checkOut) < 0
        ))
    }

    getAll(): Array<Reservation> {
        return this.reservationRepository.getAll()
    }

    getById(id: number): Reservation | null {
        return this.reservationRepository.getById(id)
    }

    add(reservation: Omit<Omit<Reservation, 'id'>, 'status'>): Reservation | null {
        const r = normalizeReservation(reservation)
        if (!this.guestRepository.getById(r.guestId) || !this.roomRepository.getById(r.roomId)) {
            return null
        }
        if (r.checkIn >= r.checkOut) {
            return null
        }
        if (!this.isRoomAvailable(r.roomId, r.checkIn, r.checkOut)) {
            return null
        }

        return this.reservationRepository.add({...r, status: 'booked'})
    }

    update(id: number, reservationUpdate: Partial<Omit<Reservation, 'id'>>): Reservation | null {
        const normUpdate = normalizeReservation(reservationUpdate)
        const curr = this.reservationRepository.getById(id)
        if (!curr) {
            return null
        }
        const currStatus = curr.status
        if ('roomId' in normUpdate || 'guestId' in normUpdate || 'status' in normUpdate) return null
        if (currStatus !== 'booked' && currStatus !== 'checked-in') return null
        const newCheckIn = normUpdate?.checkIn ?? curr.checkIn
        const newCheckOut = normUpdate?.checkOut ?? curr.checkOut
        if (newCheckIn.localeCompare(newCheckOut) >= 0) {
            return null
        }
        if (!this.isRoomAvailable(curr.roomId, newCheckIn, newCheckOut, curr.id)) {
            return null
        }

        return this.reservationRepository.update(id, normUpdate)
    }

    updateStatus(id: number, status: Reservation['status']) {
        const curr = this.reservationRepository.getById(id)
        if (!curr) {
            return null
        }
        const currStatus = curr.status
        if ((currStatus === 'booked' && status !== 'checked-in' && status !== 'cancelled') ||
            (currStatus === 'checked-in' && status !== 'checked-out') ||
            currStatus === 'checked-out' || currStatus === 'cancelled' || !currStatus) {
            return null
        }
        return this.reservationRepository.update(id, {status})
    }

    delete(id: number): Reservation | null {
        const curr = this.reservationRepository.getById(id)
        if (!curr || curr.status !== 'booked') {
            return null
        }
        return this.reservationRepository.delete(id)
    }

    getAvailableRooms(checkIn: string, checkOut: string): Array<Room> {
        if (!isValidDate(checkIn) || !isValidDate(checkOut) || checkIn >= checkOut) return []
        return this.roomRepository.getAll().filter(room =>
            this.isRoomAvailable(room.id, checkIn, checkOut)
        )
    }
}