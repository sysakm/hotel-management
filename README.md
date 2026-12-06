# Hotel Management

A Node.js and TypeScript project for learning how to build an HTTP API. The admin page lets you manage rooms, guests, and reservations and change reservation statuses. The server stores data in memory and resets it on restart.

## Getting started

```bash
npm install
npm start
```

`npm start` compiles the TypeScript code and starts the server. Open the admin page at [127.0.0.1:3030](http://127.0.0.1:3030/).

## HTTP API

| Path | Methods | Query parameters |
| --- | --- | --- |
| `/api/rooms` | `GET`, `POST`, `PUT`, `DELETE` | `roomId` |
| `/api/guests` | `GET`, `POST`, `PUT`, `DELETE` | `guestId` |
| `/api/reservations` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | `reservationId` |
| `/api/rooms/availability` | `GET` | `checkIn`, `checkOut` |
| `/api/logs` | `GET` | — |

`GET` requests for rooms, guests, or reservations return a list without an ID and a single record with an ID. `PUT`, `PATCH`, and `DELETE` require an ID. The server assigns IDs when it creates records. `POST`, `PUT`, and `PATCH` require `Content-Type: application/json` and accept request bodies up to 1,000,000 bytes.

A reservation requires an existing room and guest. The server checks room capacity and overlapping dates. Dates use `YYYY-MM-DD`. New reservations start as `booked`. The allowed `PATCH` transitions are `booked -> checked-in`, `booked -> cancelled`, and `checked-in -> checked-out`. The server logs successful changes to the console and exposes the log at `/api/logs`.

## Manual testing

After starting the server, run the requests in [requests.http](requests.http) from top to bottom. They cover record creation, overlapping reservations, room availability, status changes, deletion restrictions for linked records, and invalid requests. Some requests use IDs created by earlier requests, so restart the server before running the sequence again.
