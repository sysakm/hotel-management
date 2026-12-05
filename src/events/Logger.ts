import {EventEmitter} from "node:events"
import {
    appEvents,
    type GuestUpdateEventPair,
    type ReservationUpdateEventPair,
    type RoomUpdateEventPair
} from "./events.js"
import type {Room} from "../model/room.js"
import type {Guest} from "../model/guest.js"
import type {Reservation} from "../model/reservation.js"

export type LogRecord = {
    timestamp: string;
    message: string;
}

export class Logger extends EventEmitter {
    private records: LogRecord[] = []
    constructor() {
        super()

        this.on('console', (message: string) => {
            console.log(`[${new Date().toISOString()}] ${message}`)
        })
        this.on('save', (message: string) => {
            this.addRecord(message)
        })

        appEvents.on('room:created', (room: Room) => {
            this.record(`Room created: ${JSON.stringify(room)}`)
        })
        appEvents.on('room:updated', ({previous, current}: RoomUpdateEventPair) => {
            this.record(`Room updated: ${JSON.stringify(previous)} -> ${JSON.stringify(current)}`)
        })
        appEvents.on('room:deleted', (room: Room) => {
            this.record(`Room deleted: ${JSON.stringify(room)}`)
        })

        appEvents.on('guest:created', (guest: Guest) => {
            this.record(`Guest created: ${JSON.stringify(guest)}`)
        })
        appEvents.on('guest:updated', ({previous, current}: GuestUpdateEventPair) => {
            this.record(`Guest updated: ${JSON.stringify(previous)} -> ${JSON.stringify(current)}`)
        })
        appEvents.on('guest:deleted', (guest: Guest) => {
            this.record(`Guest deleted: ${JSON.stringify(guest)}`)
        })

        appEvents.on('reservation:created', (reservation: Reservation) => {
            this.record(`Reservation created: ${JSON.stringify(reservation)}`)
        })
        appEvents.on('reservation:updated', ({previous, current}: ReservationUpdateEventPair) => {
            this.record(`Reservation updated: ${JSON.stringify(previous)} -> ${JSON.stringify(current)}`)
        })
        appEvents.on('reservation:deleted', (reservation: Reservation) => {
            this.record(`Reservation deleted: ${JSON.stringify(reservation)}`)
        })
    }

    private record(message: string): void {
        this.log(message)
        this.save(message)
    }

    private addRecord(message: string): void {
        this.records.push({timestamp: new Date().toISOString(), message})
    }

    log(message: string) {
        this.emit('console', message)
    }

    save(message: string) {
        this.emit('save', message)
    }

    getRecords(): LogRecord[] {
        return this.records.map(obj => ({...obj}))
    }
}