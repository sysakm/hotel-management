import {createServer} from "node:http"
import {HotelController} from './src/controllers/HotelController.js'
import {createInitialGuests} from './src/model/guest.js'
import {createInitialReservations} from './src/model/reservation.js'
import {createInitialRooms} from './src/model/room.js'
import {InMemoryRepository} from './src/repositories/InMemoryRepository.js'
import {GuestService} from './src/services/GuestService.js'
import {ReservationService} from './src/services/ReservationService.js'
import {RoomService} from './src/services/RoomService.js'
import {handleRoute} from "./src/routes.js"
import {Logger} from "./src/events/Logger.js"

const PORT = 3005
const HOST = "127.0.0.1"

const roomRepository = new InMemoryRepository(createInitialRooms())
const guestRepository = new InMemoryRepository(createInitialGuests())
const reservationRepository = new InMemoryRepository(createInitialReservations())

const roomService = new RoomService(roomRepository, reservationRepository)
const guestService = new GuestService(guestRepository, reservationRepository)
const reservationService = new ReservationService(roomRepository, guestRepository, reservationRepository)

const controller = new HotelController(guestService, reservationService, roomService)

const logger = new Logger()

const server =
    createServer((request, response) => {
    void handleRoute(request, response, controller, logger);
});

server.listen(PORT, HOST, () => {
    console.log(`Server is running at http://127.0.0.1:${PORT}`);
});
