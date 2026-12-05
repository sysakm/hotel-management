import type {Guest} from '../model/guest.js'
import type {Room} from "../model/room.js";
import type {Reservation, ReservationCreate, ReservationUpdate} from "../model/reservation.js";

const EMAIL_REGEX = /^[a-z0-9]+@[a-z0-9]+\.[a-z]+$/
const ROOM_TYPE_LIST = ['single', 'double', 'suite'] as const
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const MIN_DATE = '1900-01-01'
const MAX_DATE = '2900-01-01'
const STATUS_LIST = ['booked', 'checked-in', 'checked-out', 'cancelled'] as const

export function isValidDate(value: string): boolean {
    if (!DATE_REGEX.test(value) ||
        value <= MIN_DATE || value >= MAX_DATE) return false
    const date = new Date(value)
    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    )
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function isGuest(value: unknown): value is Omit<Guest, 'id'> {
    if (!isRecord(value)) return false
    for (const key of Object.keys(value)) {
        if (!["fullName", "phone", "email"].includes(key)) return false
    }
    return (
        typeof value.fullName === "string" &&
        value.fullName.trim().length > 0 &&
        typeof value.phone === "string" &&
        value.phone.trim().length > 0 &&
        typeof value.email === "string" &&
        EMAIL_REGEX.test(value.email.trim().toLowerCase())
    )
}

export function isGuestUpdate(value: unknown): value is Partial<Omit<Guest, 'id'>> {
    if (!isRecord(value)) return false
    for (const [key, val] of Object.entries(value)) {
        if (!["fullName", "phone", "email"].includes(key)) return false
        else if (key === "fullName" && (typeof val !== "string" || val.trim().length <= 0)) return false
        else if (key === "phone" && (typeof val !== "string" || val.trim().length <= 0)) return false
        else if (key === "email" && (typeof val !== "string" || !EMAIL_REGEX.test(val.trim().toLowerCase()))) return false
    }
    return true
}

export function isRoom(value: unknown): value is Omit<Room, 'id'> {
    if (!isRecord(value)) return false
    for (const key of Object.keys(value)) {
        if (!["number", "type", "capacity", "pricePerNight"].includes(key)) return false
    }
    return (
        typeof value.number === "number" &&
        Number.isSafeInteger(value.number) &&
        value.number > 0 &&
        typeof value.type === "string" &&
        ROOM_TYPE_LIST.includes(value.type as typeof ROOM_TYPE_LIST[number]) &&
        typeof value.capacity === "number" &&
        Number.isSafeInteger(value.capacity) &&
        value.capacity > 0 &&
        typeof value.pricePerNight === "number" &&
        Number.isFinite(value.pricePerNight) &&
        value.pricePerNight > 0
    )
}

export function isRoomUpdate(value: unknown): value is Partial<Omit<Room, 'id'>> {
    if (!isRecord(value)) return false
    for (const [key, val] of Object.entries(value)) {
        if (!["number", "type", "capacity", "pricePerNight"].includes(key)) return false
        else if (key === "number" && (typeof val !== "number" || !Number.isSafeInteger(val) || val <= 0)) return false
        else if (key === "type" && (typeof val !== "string" || !ROOM_TYPE_LIST.includes(value.type as typeof ROOM_TYPE_LIST[number]))) return false
        else if (key === "capacity" && (typeof val !== "number" || !Number.isSafeInteger(val) || val <= 0)) return false
        else if (key === "pricePerNight" && (typeof val !== "number" || !Number.isFinite(val) || val <= 0)) return false
    }
    return true
}

export function isReservation(value: unknown): value is ReservationCreate {
    if (!isRecord(value)) return false
    for (const key of Object.keys(value)) {
        if (!["roomId", "guestId", "guestCount", "checkIn", "checkOut"].includes(key)) return false
    }
    return (
        typeof value.roomId === "number" &&
        Number.isSafeInteger(value.roomId) &&
        value.roomId > 0 &&
        typeof value.guestId === "number" &&
        Number.isSafeInteger(value.guestId) &&
        value.guestId > 0 &&
        typeof value.guestCount === "number" &&
        Number.isSafeInteger(value.guestCount) &&
        value.guestCount > 0 &&
        typeof value.checkIn === "string" &&
        isValidDate(value.checkIn) &&
        typeof value.checkOut === "string" &&
        isValidDate(value.checkOut)
    )
}

export function isReservationUpdate(value: unknown): value is ReservationUpdate {
    if (!isRecord(value)) return false
    for (const [key, val] of Object.entries(value)) {
        if (!["guestCount", "checkIn", "checkOut"].includes(key)) return false
        else if (key === "guestCount" && (
            typeof val !== "number" || !Number.isSafeInteger(val) || val <= 0)) return false
        else if (key === "checkIn" && (
            typeof val !== "string" || !isValidDate(val))) return false
        else if (key === "checkOut" && (
            typeof val !== "string" ||
            !DATE_REGEX.test(val) || !isValidDate(val))) return false
    }
    return true
}

export function isReservationStatusUpdate(value: unknown): value is {status: Reservation['status']} {
    if (!isRecord(value)) return false
    for (const [key, val] of Object.entries(value)) {
        if (key !== 'status') return false
        if (typeof val !== 'string' ||
            !['booked', 'checked-in', 'checked-out', 'cancelled'].includes(val)) return false
    }
    return 'status' in value
}

export function isValidDateInterval(checkIn: string, checkOut: string) {
    return isValidDate(checkIn) && isValidDate(checkOut) && checkIn < checkOut
}

export function validateIdString(idString: string) {
    const id = Number(idString)
    if (!/^[1-9]\d*$/.test(idString) || !Number.isSafeInteger(id) || id <= 0) {
        return null
    }
    return id
}