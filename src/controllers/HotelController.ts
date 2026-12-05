import type { IncomingMessage, ServerResponse } from "node:http"
import { GuestService } from "../services/GuestService.js"
import { ReservationService } from "../services/ReservationService.js"
import { RoomService } from "../services/RoomService.js"
import { isJsonContentType, readJsonBody, sendJson } from "../utils/http.js"
import { isGuest, isGuestUpdate, isReservation, isReservationStatusUpdate, isReservationUpdate, isRoom, isRoomUpdate, isValidDateInterval, validateIdString } from "../utils/validation.js"

export class HotelController {
    constructor(private guestService: GuestService,
                private reservationService: ReservationService,
                private roomService: RoomService) {}

    getAllRooms(response: ServerResponse) {
        sendJson(response, 200, this.roomService.getAll())
    }

    getRoomById(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Room ID must be a positive integer'})
            return
        }
        const result = this.roomService.getById(id)
        if (!result) {
            sendJson(response, 404, {error: 'Room ID not found'})
            return
        }
        sendJson(response, 200, result)
    }

    async addRoom(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isRoom(body) || 'id' in body) {
            sendJson(response, 400, {error: 'Body must be a valid room object without ID'})
            return
        }
        const result = this.roomService.add(body)
        if (!result.ok) {
            if (result.code === 'ROOM_NUMBER_CONFLICT') {
                sendJson(response, 409, {error: 'Room number conflict'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during room creation'})
            return
        }
        sendJson(response, 201, {message: 'Room created', value: result.value})
    }

    async updateRoom(request: IncomingMessage, response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Room ID must be a positive integer'})
            return
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isRoomUpdate(body) || 'id' in body) {
            sendJson(response, 400, {error: 'Body must be a valid room partial object without ID'})
            return
        }
        const result = this.roomService.update(id, body)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Room ID not found'})
                return
            }
            if (result.code === 'ROOM_NUMBER_CONFLICT') {
                sendJson(response, 409, {error: 'Room number conflict'})
                return
            }
            if (result.code === 'ROOM_HAS_BIGGER_RESERVATIONS') {
                sendJson(response, 409, {error: 'Room capacity lower than one of its reservations'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during room update'})
            return
        }
        sendJson(response, 200, {message: 'Room updated', value: result.value})
    }

    deleteRoom(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Room ID must be a positive integer'})
            return
        }
        const result = this.roomService.delete(id)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Room ID not found'})
                return
            }
            if (result.code === 'ROOM_HAS_RESERVATIONS') {
                sendJson(response, 409, {error: 'Attempt to delete room with reservations'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during room deletion'})
            return
        }
        sendJson(response, 200, {message: 'Room deleted', value: result.value})
    }

    getAllGuests(response: ServerResponse) {
        sendJson(response, 200, this.guestService.getAll())
    }

    getGuestById(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Guest ID must be a positive integer'})
            return
        }
        const result = this.guestService.getById(id)
        if (!result) {
            sendJson(response, 404, {error: 'Guest ID not found'})
            return
        }
        sendJson(response, 200, result)
    }

    async addGuest(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isGuest(body) || 'id' in body) {
            sendJson(response, 400, {error: 'Body must be a valid guest object without ID'})
            return
        }
        const result = this.guestService.add(body)
        if (!result.ok) {
            if (result.code === 'GUEST_EMAIL_CONFLICT') {
                sendJson(response, 409, {error: 'Guest email conflict'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during guest creation'})
            return
        }
        sendJson(response, 201, {message: 'Guest created', value: result.value})
    }

    async updateGuest(request: IncomingMessage, response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Guest ID must be a positive integer'})
            return
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isGuestUpdate(body) || 'id' in body) {
            sendJson(response, 400, {error: 'Body must be a valid guest partial object without ID'})
            return
        }
        const result = this.guestService.update(id, body)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Guest ID not found'})
                return
            }
            if (result.code === 'GUEST_EMAIL_CONFLICT') {
                sendJson(response, 409, {error: 'Guest email conflict'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during guest update'})
            return
        }
        sendJson(response, 200, {message: 'Guest updated', value: result.value})
    }

    deleteGuest(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Guest ID must be a positive integer'})
            return
        }
        const result = this.guestService.delete(id)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Guest ID not found'})
                return
            }
            if (result.code === 'GUEST_HAS_RESERVATIONS') {
                sendJson(response, 409, {error: 'Attempt to delete guest with reservations'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during guest deletion'})
            return
        }
        sendJson(response, 200, {message: 'Guest deleted', value: result.value})
    }

    getAllReservations(response: ServerResponse) {
        sendJson(response, 200, this.reservationService.getAll())
    }

    getReservationById(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Reservation ID must be a positive integer'})
            return
        }
        const result = this.reservationService.getById(id)
        if (!result) {
            sendJson(response, 404, {error: 'Reservation ID not found'})
            return
        }
        sendJson(response, 200, result)
    }

    async addReservation(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isReservation(body) || 'id' in body || 'status' in body) {
            sendJson(response, 400, {error: 'Body must be a valid reservation object without ID and status'})
            return
        }
        const result = this.reservationService.add(body)
        if (!result.ok) {
            if (result.code === 'GUEST_NOT_FOUND') {
                sendJson(response, 404, {error: 'Guest ID not found'})
                return
            }
            if (result.code === 'ROOM_NOT_FOUND') {
                sendJson(response, 404, {error: 'Room ID not found'})
                return
            }
            if (result.code === 'INVALID_INTERVAL') {
                sendJson(response, 400, {error: 'Invalid date interval provided'})
                return
            }
            if (result.code === 'ROOM_NOT_AVAILABLE') {
                sendJson(response, 409, {error: 'Room not available for provided date interval'})
                return
            }
            if (result.code === 'TOO_MANY_GUESTS') {
                sendJson(response, 409, {error: 'Room not big enough'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during reservation creation'})
            return
        }
        sendJson(response, 201, {message: 'Reservation created', value: result.value})
    }

    async updateReservation(request: IncomingMessage, response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Reservation ID must be a positive integer'})
            return
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isReservationUpdate(body)) {
            sendJson(response, 400, {error: 'Body can only contain guestCount, checkIn and checkOut fields'})
            return
        }
        const result = this.reservationService.update(id, body)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Reservation ID not found'})
                return
            }
            if (result.code === 'FORBIDDEN_UPDATE_FIELD') {
                sendJson(response, 400, {error: 'Forbidden field included in update'})
                return
            }
            if (result.code === 'FORBIDDEN_UPDATE_STATUS') {
                sendJson(response, 409, {error: 'Update allowed only for booked or checked-in reservations'})
                return
            }
            if (result.code === 'INVALID_INTERVAL') {
                sendJson(response, 400, {error: 'Invalid date interval provided'})
                return
            }
            if (result.code === 'ROOM_NOT_AVAILABLE') {
                sendJson(response, 409, {error: 'Room not available for resulting date interval'})
                return
            }
            if (result.code === 'TOO_MANY_GUESTS') {
                sendJson(response, 409, {error: 'Room not big enough'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during reservation update'})
            return
        }
        sendJson(response, 200, {message: 'Reservation updated', value: result.value})
    }

    async updateReservationStatus(request: IncomingMessage, response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Reservation ID must be a positive integer'})
            return
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: 'Content-Type must be application/json'})
            return
        }
        const body = await readJsonBody(request);
        if (!isReservationStatusUpdate(body)) {
            sendJson(response, 400, {error: 'Body must only contain a valid status field'})
            return
        }
        const result = this.reservationService.updateStatus(id, body.status)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Reservation ID not found'})
                return
            }
            if (result.code === 'FORBIDDEN_STATUS_TRANSITION') {
                sendJson(response, 409, {error: 'Forbidden status transition'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during reservation status update'})
            return
        }
        sendJson(response, 200, {message: 'Reservation status updated', value: result.value})
    }

    deleteReservation(response: ServerResponse, idString: string) {
        const id = validateIdString(idString)
        if (!id) {
            sendJson(response, 400, {error: 'Reservation ID must be a positive integer'})
            return
        }
        const result = this.reservationService.delete(id)
        if (!result.ok) {
            if (result.code === 'ENTITY_NOT_FOUND') {
                sendJson(response, 404, {error: 'Reservation ID not found'})
                return
            }
            if (result.code === 'FORBIDDEN_DELETE_STATUS') {
                sendJson(response, 409, {error: 'Only booked reservations can be deleted'})
                return
            }
            sendJson(response, 500, {error: 'Unexpected error during reservation deletion'})
            return
        }
        sendJson(response, 200, {message: 'Reservation deleted', value: result.value})
    }

    getAvailableRooms(response: ServerResponse, rawCheckIn: string, rawCheckOut: string) {
        if (!isValidDateInterval(rawCheckIn, rawCheckOut)) {
            sendJson(response, 400, {error: 'Invalid date interval provided'})
            return
        }
        sendJson(response, 200, this.reservationService.getAvailableRooms(rawCheckIn, rawCheckOut))
    }
}