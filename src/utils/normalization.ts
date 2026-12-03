import type {Guest} from '../model/guest.js'
import type {Room} from "../model/room.js";
import type {Reservation} from "../model/reservation.js";

export function normalizeGuest<T extends Partial<Guest>>(value: T): T {
    const obj = {} as T
    if ('id' in value) obj.id = value.id
    if ('fullName' in value) obj.fullName = value.fullName.trim()
    if ('phone' in value) obj.phone = value.phone.trim()
    if ('email' in value) obj.email = value.email.trim().toLowerCase()
    return obj
}

export function normalizeRoom<T extends Partial<Room>>(value: T): T {
    // const obj = {} as T
    // if ('id' in value) obj.id = value.id
    // if ('number' in value) obj.number = value.number
    // if ('type' in value) obj.type = value.type
    // if ('capacity' in value) obj.capacity = value.capacity
    // if ('pricePerNight' in value) obj.pricePerNight = Math.round(value.pricePerNight * 100) / 100
    // return obj
    return {...value}
}

export function normalizeReservation<T extends Partial<Reservation>>(value: T): T {
    return {...value}  // nothing to normalize
}