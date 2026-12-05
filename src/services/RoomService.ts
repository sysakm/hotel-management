import type {CrudInterface, ServiceResult} from "../interfaces/CrudInterface.js";
import type {Reservation} from "../model/reservation.js";
import {normalizeRoom} from "../utils/normalization.js";
import type {Room} from "../model/room.js";
import type {RepositoryError} from "../repositories/InMemoryRepository.js";

export type RoomError = RepositoryError | 'ROOM_NUMBER_CONFLICT' | 'ROOM_HAS_RESERVATIONS' | 'ROOM_HAS_BIGGER_RESERVATIONS'

export class RoomService implements CrudInterface<Room, RoomError> {
    constructor(
        private roomRepository: CrudInterface<Room, RepositoryError>,
        private reservationRepository: CrudInterface<Reservation, RepositoryError>) {}

    getAll(): Array<Room> {
        return this.roomRepository.getAll()
    }

    getById(id: number): Room | null {
        return this.roomRepository.getById(id)
    }

    add(room: Omit<Room, 'id'>): ServiceResult<Room, RoomError> {
        const newRoom = normalizeRoom(room)
        if (this.roomRepository.getAll().some(otherRoom => otherRoom.number === newRoom.number)) {
            return {ok: false, code: 'ROOM_NUMBER_CONFLICT'}
        }

        return this.roomRepository.add(newRoom)
    }

    update(id: number, roomUpdate: Partial<Omit<Room, 'id'>>): ServiceResult<Room, RoomError> {
        if (!this.roomRepository.getById(id)) {
            return {ok: false, code: 'ENTITY_NOT_FOUND'}
        }
        const normUpdate = normalizeRoom(roomUpdate)
        if ('number' in normUpdate && this.roomRepository.getAll().some(
            otherRoom => id !== otherRoom.id && otherRoom.number === normUpdate.number)) {
            return {ok: false, code: 'ROOM_NUMBER_CONFLICT'}
        }
        const newCapacity = normUpdate.capacity ?? null
        if (newCapacity && this.reservationRepository.getAll().some(
            res => (res.status === 'booked' || res.status === 'checked-in') && 
                res.roomId === id && res.guestCount > newCapacity)) {
            return {ok: false, code: 'ROOM_HAS_BIGGER_RESERVATIONS'}
        }
        return this.roomRepository.update(id, normUpdate)
    }

    delete(id: number): ServiceResult<Room, RoomError> {
        if (this.reservationRepository.getAll().some(res => res.roomId === id)) {
            return {ok: false, code: 'ROOM_HAS_RESERVATIONS'}
        }
        return this.roomRepository.delete(id)
    }
}