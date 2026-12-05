import type {CrudInterface, ServiceResult} from "../interfaces/CrudInterface.js";
import type {Room} from "../model/room.js";
import type {Reservation, ReservationCreate, ReservationUpdate} from "../model/reservation.js";
import type {Guest} from "../model/guest.js";
import {normalizeReservation} from "../utils/normalization.js";
import {isValidDate} from "../utils/validation.js";
import type {RepositoryError} from "../repositories/InMemoryRepository.js";

export type ReservationError =
    RepositoryError
    | 'ROOM_NOT_FOUND'
    | 'GUEST_NOT_FOUND'
    | 'INVALID_INTERVAL'
    | 'ROOM_NOT_AVAILABLE'
    | 'TOO_MANY_GUESTS'
    | 'FORBIDDEN_UPDATE_FIELD'
    | 'FORBIDDEN_UPDATE_STATUS'
    | 'FORBIDDEN_STATUS_TRANSITION'
    | 'FORBIDDEN_DELETE_STATUS'

export class ReservationService implements CrudInterface<
    Reservation, ReservationError, ReservationCreate, ReservationUpdate
> {
    constructor(
        private roomRepository: CrudInterface<Room, RepositoryError>,
        private guestRepository: CrudInterface<Guest, RepositoryError>,
        private reservationRepository: CrudInterface<Reservation, RepositoryError>) {}

    isRoomBigEnough(roomId: number, guestCount: number): boolean | null {
        const room = this.roomRepository.getAll().find(room => room.id === roomId)
        if (!room) return null
        return room.capacity >= guestCount
    }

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

    add(reservation: ReservationCreate): ServiceResult<Reservation, ReservationError> {
        const r = normalizeReservation(reservation)
        if (!this.guestRepository.getById(r.guestId)) {
            return {ok: false, code: 'GUEST_NOT_FOUND'}
        }
        if (!this.roomRepository.getById(r.roomId)) {
            return {ok: false, code: 'ROOM_NOT_FOUND'}
        }
        if (r.checkIn >= r.checkOut) {
            return {ok: false, code: 'INVALID_INTERVAL'}
        }
        if (!this.isRoomAvailable(r.roomId, r.checkIn, r.checkOut)) {
            return {ok: false, code: 'ROOM_NOT_AVAILABLE'}
        }
        if (!this.isRoomBigEnough(r.roomId, r.guestCount)) {
            return {ok: false, code: 'TOO_MANY_GUESTS'}
        }

        return this.reservationRepository.add({...r, status: 'booked'})
    }

    update(id: number, reservationUpdate: ReservationUpdate): ServiceResult<Reservation, ReservationError> {
        const normUpdate = normalizeReservation(reservationUpdate)
        const curr = this.reservationRepository.getById(id)
        if (!curr) {
            return {ok: false, code: 'ENTITY_NOT_FOUND'}
        }
        const currStatus = curr.status
        if ('roomId' in normUpdate || 'guestId' in normUpdate || 'status' in normUpdate) {
            return {ok: false, code: 'FORBIDDEN_UPDATE_FIELD'}
        }
        if (currStatus !== 'booked' && currStatus !== 'checked-in') {
            return {ok: false, code: 'FORBIDDEN_UPDATE_STATUS'}
        }
        const newGuestCount = normUpdate?.guestCount ?? curr.guestCount
        const newCheckIn = normUpdate?.checkIn ?? curr.checkIn
        const newCheckOut = normUpdate?.checkOut ?? curr.checkOut
        if (newCheckIn >= newCheckOut) {
            return {ok: false, code: 'INVALID_INTERVAL'}
        }
        if (!this.isRoomAvailable(curr.roomId, newCheckIn, newCheckOut, curr.id)) {
            return {ok: false, code: 'ROOM_NOT_AVAILABLE'}
        }
        if (!this.isRoomBigEnough(curr.roomId, newGuestCount)) {
            return {ok: false, code: 'TOO_MANY_GUESTS'}
        }

        return this.reservationRepository.update(id, normUpdate)
    }

    updateStatus(id: number, status: Reservation['status']): ServiceResult<Reservation, ReservationError> {
        const curr = this.reservationRepository.getById(id)
        if (!curr) {
            return {ok: false, code: 'ENTITY_NOT_FOUND'}
        }
        const currStatus = curr.status
        if ((currStatus === 'booked' && status !== 'checked-in' && status !== 'cancelled') ||
            (currStatus === 'checked-in' && status !== 'checked-out') ||
            currStatus === 'checked-out' || currStatus === 'cancelled' || !currStatus) {
            return {ok: false, code: 'FORBIDDEN_STATUS_TRANSITION'}
        }
        return this.reservationRepository.update(id, {status})
    }

    delete(id: number): ServiceResult<Reservation, ReservationError> {
        const curr = this.reservationRepository.getById(id)
        if (!curr) {
            return {ok: false, code: 'ENTITY_NOT_FOUND'}
        }
        if (curr.status !== 'booked') {
            return {ok: false, code: 'FORBIDDEN_DELETE_STATUS'}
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