import type {CrudInterface} from "../interfaces/CrudInterface.js";
import type {Reservation} from "../model/reservation.js";
import {normalizeRoom} from "../utils/normalization.js";
import type {Room} from "../model/room.js";

export class RoomService implements CrudInterface<Room> {
    constructor(
        private roomRepository: CrudInterface<Room>,
        private reservationRepository: CrudInterface<Reservation>) {}

    getAll(): Array<Room> {
        return this.roomRepository.getAll()
    }

    getById(id: number): Room | null {
        return this.roomRepository.getById(id)
    }

    add(room: Omit<Room, 'id'>): Room | null {
        const newRoom = normalizeRoom(room)
        if (this.roomRepository.getAll().some(otherRoom => otherRoom.number === newRoom.number)) {
            return null
        }

        return this.roomRepository.add(newRoom)
    }

    update(id: number, roomUpdate: Partial<Omit<Room, 'id'>>): Room | null {
        const normUpdate = normalizeRoom(roomUpdate)
        if ('number' in normUpdate && this.roomRepository.getAll().some(
            otherRoom => id !== otherRoom.id && otherRoom.number === normUpdate.number)) {
            return null
        }
        return this.roomRepository.update(id, normUpdate)
    }

    delete(id: number): Room | null {
        if (this.reservationRepository.getAll().some(res => res.roomId === id)) {
            return null
        }
        return this.roomRepository.delete(id)
    }
}