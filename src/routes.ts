import {readFile} from "node:fs/promises"
import {dirname, join, resolve} from "node:path"
import {fileURLToPath} from "node:url"
import type {IncomingMessage, ServerResponse} from "node:http"
import { InvalidJsonError, PayloadTooLargeError, sendJson, sendMethodNotAllowed } from "./utils/http.js"
import type { HotelController } from "./controllers/HotelController.js"
import type {Logger} from "./events/Logger.js"

const BUILD_DIR = dirname(fileURLToPath(import.meta.url))
const PROJECT_DIR = resolve(BUILD_DIR, "../..")
const PUBLIC_DIR = join(PROJECT_DIR, "public")

export const ALLOWED_METHODS: Record<string, string[]> = {
    "/": ["GET"],
    "/client.js": ["GET"],
    "/styles.css": ["GET"],
    "/api/rooms": ["GET", "POST", "PUT", "DELETE"],
    "/api/guests": ["GET", "POST", "PUT", "DELETE"],
    "/api/reservations": ["GET", "POST", "PUT", "PATCH", "DELETE"],
    "/api/rooms/availability": ["GET"],
    "/api/logs": ["GET"]
}

export async function sendStaticFile(
    response: ServerResponse,
    fileName: string,
    contentType: string,
): Promise<void> {
    try {
        const content = await readFile(join(PUBLIC_DIR, fileName));
        response.writeHead(200, {
            "Content-Type": contentType,
            "Content-Length": content.length,
        });
        response.end(content);
    } catch (error: unknown) {
        const isMissingFile =
            typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
        if (isMissingFile) {
            response.writeHead(404, {"Content-Type": "text/plain; charset=utf-8"});
            response.end("Not Found");
            return;
        }
        sendJson(response, 500, {error: "Could not read static file"});
    }
}

function sendRouteError(response: ServerResponse, error: unknown): void {
    if (response.headersSent) {
        response.destroy()
        return
    }
    if (error instanceof PayloadTooLargeError) {
        sendJson(response, 413, {error: error.message});
        return
    }
    if (error instanceof InvalidJsonError) {
        sendJson(response, 400, {error: error.message});
        return;
    }
    console.error("Unexpected request error", error);
    sendJson(response, 500, {error: "Internal server error"});
}

export async function handleRoute(
    request: IncomingMessage,
    response: ServerResponse,
    controller: HotelController,
    logger: Logger
) {
    try {
        const url = new URL(request.url ?? '/', 'http://localhost/')
        const method = request.method ?? 'GET'
        const pathname = url.pathname
        const searchParams = url.searchParams
        
        if (pathname === '/') {
            if (method !== 'GET') {
                sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
                return
            }
            await sendStaticFile(response, 'index.html', 'text/html; charset=utf-8')
            return
        }
        if (pathname === '/client.js') {
            if (method !== 'GET') {
                sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
                return
            }
            await sendStaticFile(response, 'client.js', 'application/javascript; charset=utf-8')
            return
        }
        if (pathname === '/styles.css') {
            if (method !== 'GET') {
                sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
                return
            }
            await sendStaticFile(response, 'styles.css', 'text/css; charset=utf-8')
            return
        }

        if (pathname === '/api/rooms') {
            const roomIdString = searchParams.get('roomId')
            if (method === 'GET') {
                if (roomIdString === null) {
                    controller.getAllRooms(response)
                    return
                }
                controller.getRoomById(response, roomIdString)
                return
            }
            if (method === 'POST') {
                await controller.addRoom(request, response)
                return
            }
            if (roomIdString === null && (method === 'PUT' || method === 'DELETE')) {
                sendJson(response, 400, {error: 'No room ID provided'})
                return
            }
            if (method === 'PUT') {
                await controller.updateRoom(request, response, roomIdString!)
                return
            }
            if (method === 'DELETE') {
                controller.deleteRoom(response, roomIdString!)
                return
            }
            sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
            return
        }

        if (pathname === '/api/guests') {
            const guestIdString = searchParams.get('guestId')
            if (method === 'GET') {
                if (guestIdString === null) {
                    controller.getAllGuests(response)
                    return
                }
                controller.getGuestById(response, guestIdString)
                return
            }
            if (method === 'POST') {
                await controller.addGuest(request, response)
                return
            }
            if (guestIdString === null && (method === 'PUT' || method === 'DELETE')) {
                sendJson(response, 400, {error: 'No guest ID provided'})
                return
            }
            if (method === 'PUT') {
                await controller.updateGuest(request, response, guestIdString!)
                return
            }
            if (method === 'DELETE') {
                controller.deleteGuest(response, guestIdString!)
                return
            }
            sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
            return
        }

        if (pathname === '/api/reservations') {
            const reservationIdString = searchParams.get('reservationId')
            if (method === 'GET') {
                if (reservationIdString === null) {
                    controller.getAllReservations(response)
                    return
                }
                controller.getReservationById(response, reservationIdString)
                return
            }
            if (method === 'POST') {
                await controller.addReservation(request, response)
                return
            }
            if (reservationIdString === null && (method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
                sendJson(response, 400, {error: 'No reservation ID provided'})
                return
            }
            if (method === 'PUT') {
                await controller.updateReservation(request, response, reservationIdString!)
                return
            }
            if (method === 'PATCH') {
                await controller.updateReservationStatus(request, response, reservationIdString!)
                return
            }
            if (method === 'DELETE') {
                controller.deleteReservation(response, reservationIdString!)
                return
            }
            sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
            return
        }
        if (pathname === '/api/rooms/availability') {
            if (method !== 'GET') {
                sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
                return
            }
            const rawCheckIn = searchParams.get('checkIn')
            const rawCheckOut = searchParams.get('checkOut')
            if (rawCheckIn === null || rawCheckOut === null) {
                sendJson(response, 400, {error: 'Both checkIn and checkOut need to be provided'})
                return
            }
            controller.getAvailableRooms(response, rawCheckIn, rawCheckOut)
            return
        }
        if (pathname === '/api/logs') {
            if (method !== 'GET') {
                sendMethodNotAllowed(response, ALLOWED_METHODS[pathname]!)
                return
            }
            sendJson(response, 200, logger.getRecords())
            return
        }

        sendJson(response, 404, {error: `Route not found: ${method} ${pathname}`})
    } catch (error: unknown) {
        sendRouteError(response, error)
    }
}