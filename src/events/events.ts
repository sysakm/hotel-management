import {EventEmitter} from "node:events"
import type {Room} from "../model/room.js"
import type {Guest} from "../model/guest.js"
import type {Reservation} from "../model/reservation.js"

export type RoomUpdateEventPair = {previous: Room, current: Room}
export type GuestUpdateEventPair = {previous: Guest, current: Guest}
export type ReservationUpdateEventPair = {previous: Reservation, current: Reservation}

export const appEvents = new EventEmitter()