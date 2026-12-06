const refreshButton = document.getElementById("refresh-button")
const refreshResult = document.getElementById("refresh-result")

const roomNumber = document.getElementById("number")
const roomType = document.getElementById("type")
const roomCapacity = document.getElementById("capacity")
const roomPrice = document.getElementById("pricePerNight")
const roomAdd = document.getElementById("room-button")
const roomUpdate = document.getElementById("room-update")
const roomDelete = document.getElementById("room-delete")
const roomResult = document.getElementById("room-result")
const roomList = document.getElementById("room-list")

const guestName = document.getElementById("fullName")
const guestEmail = document.getElementById("email")
const guestPhone = document.getElementById("phone")
const guestAdd = document.getElementById("guest-button")
const guestUpdate = document.getElementById("guest-update")
const guestDelete = document.getElementById("guest-delete")
const guestResult = document.getElementById("guest-result")
const guestList = document.getElementById("guest-list")

const reservationRoomId = document.getElementById("roomId")
const reservationGuestId = document.getElementById("guestId")
const reservationGuestCount = document.getElementById("guestCount")
const reservationCheckIn = document.getElementById("checkIn")
const reservationCheckOut = document.getElementById("checkOut")
const reservationAdd = document.getElementById("reservation-button")
const reservationUpdate = document.getElementById("reservation-update")
const reservationDelete = document.getElementById("reservation-delete")
const reservationStatus = document.getElementById("status")
const reservationUpdateStatus = document.getElementById("reservation-update-status")
const reservationResult = document.getElementById("reservation-result")
const reservationList = document.getElementById("reservation-list")

let chosenRoom = 0
const roomIdToButton = new Map()
let chosenGuest = 0
const guestIdToButton = new Map()
let chosenReservation = 0
const reservationIdToButton = new Map()

let refreshNum = 0

async function getJson(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? `Request failed (${response.status})`);
    }
    return data;
}

function formatRoom(room) {
    const row = document.createElement("tr")
    row.appendChild(document.createElement('td')).textContent = room.id
    row.appendChild(document.createElement('td')).textContent = room.number
    row.appendChild(document.createElement('td')).textContent = room.type
    row.appendChild(document.createElement('td')).textContent = room.capacity
    row.appendChild(document.createElement('td')).textContent = room.pricePerNight

    const button = document.createElement("button")
    button.type = 'button'
    button.textContent = 'select'
    button.addEventListener("click", () => {
        chooseRoom(room.id)
    })
    roomIdToButton.set(room.id, button)
    row.append(button)

    return row
}

function formatGuest(guest) {
    const row = document.createElement("tr")
    row.appendChild(document.createElement('td')).textContent = guest.id
    row.appendChild(document.createElement('td')).textContent = guest.fullName
    row.appendChild(document.createElement('td')).textContent = guest.email
    row.appendChild(document.createElement('td')).textContent = guest.phone

    const button = document.createElement("button")
    button.type = 'button'
    button.textContent = 'select'
    button.addEventListener("click", () => {
        chooseGuest(guest.id)
    })
    guestIdToButton.set(guest.id, button)
    row.append(button)

    return row
}

function formatReservation(reservation) {
    const row = document.createElement("tr")
    row.appendChild(document.createElement('td')).textContent = reservation.id
    row.appendChild(document.createElement('td')).textContent = reservation.roomId
    row.appendChild(document.createElement('td')).textContent = reservation.guestId
    row.appendChild(document.createElement('td')).textContent = reservation.guestCount
    row.appendChild(document.createElement('td')).textContent = reservation.checkIn
    row.appendChild(document.createElement('td')).textContent = reservation.checkOut
    row.appendChild(document.createElement('td')).textContent = reservation.status

    const button = document.createElement("button")
    button.type = 'button'
    button.textContent = 'select'
    button.addEventListener("click", () => {
        chooseReservation(reservation.id, reservation.status)
    })
    reservationIdToButton.set(reservation.id, button)
    row.append(button)

    return row
}

function createOptionTagFromObject(obj) {
    const option = document.createElement('option')
    option.value = obj.id.toString()
    option.textContent = obj.id.toString()
    return option
}

function createOptionTagFromStatus(status) {
    const option = document.createElement('option')
    option.value = status
    option.textContent = status
    return option
}

async function loadData() {
    refreshNum += 1
    const thisRefresh = refreshNum
    const rooms = await getJson("/api/rooms")
    const guests = await getJson("/api/guests")
    const reservations = await getJson("/api/reservations")
    if (thisRefresh !== refreshNum) return
    if (chosenRoom) chooseRoom(chosenRoom)
    if (chosenGuest) chooseGuest(chosenGuest)
    if (chosenReservation) chooseReservation(chosenReservation)
    roomList.replaceChildren()
    reservationRoomId.replaceChildren()
    chosenRoom = 0
    roomIdToButton.clear()
    guestList.replaceChildren()
    reservationGuestId.replaceChildren()
    chosenGuest = 0
    guestIdToButton.clear()
    reservationList.replaceChildren()
    chosenReservation = 0
    reservationIdToButton.clear()
    for (const room of rooms.toSorted((a, b) => a.id - b.id)) {
        roomList.append(formatRoom(room))
        reservationRoomId.append(createOptionTagFromObject(room))
    }
    for (const guest of guests.toSorted((a, b) => a.id - b.id)) {
        guestList.append(formatGuest(guest))
        reservationGuestId.append(createOptionTagFromObject(guest))
    }
    for (const reservation of reservations.toSorted((a, b) => a.id - b.id)) {
        reservationList.append(formatReservation(reservation))
    }
}

function chooseRoom(roomId) {
    roomNumber.value = ''
    roomType.value = ''
    roomCapacity.value = ''
    roomPrice.value = ''
    if (chosenRoom === roomId) {
        chosenRoom = 0
        roomAdd.disabled = false
        roomUpdate.disabled = true
        roomDelete.disabled = true
        roomResult.textContent = ''
        roomIdToButton.get(roomId).textContent = 'select'
        return
    }
    if (chosenRoom) roomIdToButton.get(chosenRoom).textContent = 'select'
    chosenRoom = roomId
    console.log('Room chosen:', roomId)
    roomAdd.disabled = true
    roomUpdate.disabled = false
    roomDelete.disabled = false
    roomResult.textContent = `Room ${roomId} currently chosen`
    roomIdToButton.get(roomId).textContent = 'unselect'
}

function chooseGuest(guestId) {
    guestName.value = ''
    guestEmail.value = ''
    guestPhone.value = ''
    if (chosenGuest === guestId) {
        chosenGuest = 0
        guestAdd.disabled = false
        guestUpdate.disabled = true
        guestDelete.disabled = true
        guestResult.textContent = ''
        guestIdToButton.get(guestId).textContent = 'select'
        return
    }
    if (chosenGuest) guestIdToButton.get(chosenGuest).textContent = 'select'
    chosenGuest = guestId
    console.log('Guest chosen:', guestId)
    guestAdd.disabled = true
    guestUpdate.disabled = false
    guestDelete.disabled = false
    guestResult.textContent = `Guest ${guestId} currently chosen`
    guestIdToButton.get(guestId).textContent = 'unselect'
}

function populateReservationStatusOptions(status) {
    if (status === 'booked') {
        reservationStatus.append(createOptionTagFromStatus('checked-in'))
        reservationStatus.append(createOptionTagFromStatus('cancelled'))
    } else if (status === 'checked-in') {
        reservationStatus.append(createOptionTagFromStatus('checked-out'))
    }
}

function chooseReservation(reservationId, status) {
    reservationGuestCount.value = ''
    reservationCheckIn.value = ''
    reservationCheckOut.value = ''
    if (chosenReservation === reservationId) {
        chosenReservation = 0
        reservationAdd.disabled = false
        reservationRoomId.disabled = false
        reservationGuestId.disabled = false
        reservationUpdate.disabled = true
        reservationDelete.disabled = true
        reservationStatus.replaceChildren()
        reservationUpdateStatus.disabled = true
        reservationResult.textContent = ''
        reservationIdToButton.get(reservationId).textContent = 'select'
        return
    }
    if (chosenReservation) reservationIdToButton.get(chosenReservation).textContent = 'select'
    chosenReservation = reservationId
    console.log('Reservation chosen:', reservationId)
    reservationAdd.disabled = true
    reservationRoomId.disabled = true
    reservationGuestId.disabled = true
    reservationUpdate.disabled = status !== 'booked' && status !== 'checked-in'
    reservationDelete.disabled = status !== 'booked'
    reservationStatus.replaceChildren()
    populateReservationStatusOptions(status)
    reservationUpdateStatus.disabled = reservationStatus.options.length === 0
    reservationResult.textContent = `Reservation ${reservationId} currently chosen`
    reservationIdToButton.get(reservationId).textContent = 'unselect'
}

refreshButton.addEventListener("click", async () => {
    refreshResult.textContent = "Refreshing..."
    try {
        await loadData()
        refreshResult.textContent = "Refreshed successfully"
    } catch (error) {
        refreshResult.textContent = error.message
    }
})

roomAdd.addEventListener("click", async () => {
    const number = Number(roomNumber.value.trim())
    if (!Number.isSafeInteger(number) || number <= 0) {
        roomResult.textContent = "Enter a valid room number"
        return
    }
    const type = roomType.value
    if (!type) {
        roomResult.textContent = "Choose a room type"
        return
    }
    const capacity = Number(roomCapacity.value.trim())
    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
        roomResult.textContent = "Enter a valid capacity"
        return
    }
    const pricePerNight = Number(roomPrice.value.trim())
    if (Number.isNaN(pricePerNight) || pricePerNight <= 0) {
        roomResult.textContent = "Enter a valid price"
        return
    }
    roomResult.textContent = "Adding a room...";
    try {
        const data = await getJson("/api/rooms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ number, type, capacity, pricePerNight }),
        })
        roomNumber.value = ""
        roomType.value = ""
        roomCapacity.value = ""
        roomPrice.value = ""
        await loadData()
        roomResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        roomResult.textContent = error.message;
    }
})

roomUpdate.addEventListener("click", async () => {
    const updateObj = {}
    const number = Number(roomNumber.value.trim())
    if (Number.isSafeInteger(number) && number > 0) {updateObj.number = number}
    else if (roomNumber.value !== '') {
        roomResult.textContent = "Enter a valid room number"
        return
    }
    const type = roomType.value
    if (type) {updateObj.type = type}
    const capacity = Number(roomCapacity.value.trim())
    if (Number.isSafeInteger(capacity) && capacity > 0) {updateObj.capacity = capacity}
    else if (roomCapacity.value !== '') {
        roomResult.textContent = "Enter a valid capacity"
        return
    }
    const pricePerNight = Number(roomPrice.value.trim())
    if (!Number.isNaN(pricePerNight) && pricePerNight > 0) {updateObj.pricePerNight = pricePerNight}
    else if (roomPrice.value !== '') {
        roomResult.textContent = "Enter a valid price"
        return
    }
    if (Object.keys(updateObj).length === 0) {
        roomResult.textContent = "Complete the fields you wish to update"
        return
    }
    roomResult.textContent = "Updating a room...";
    try {
        const data = await getJson("/api/rooms" + `?roomId=${chosenRoom}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updateObj),
        })
        roomNumber.value = ""
        roomType.value = ""
        roomCapacity.value = ""
        roomPrice.value = ""
        await loadData()
        roomResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        roomResult.textContent = error.message;
    }
})

roomDelete.addEventListener("click", async () => {
    roomResult.textContent = "Deleting a room...";
    try {
        const data = await getJson("/api/rooms" + `?roomId=${chosenRoom}`, {
            method: "DELETE"
        })
        await loadData()
        roomResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        roomResult.textContent = error.message;
    }
})

guestAdd.addEventListener("click", async () => {
    const fullName = guestName.value.trim()
    if (!fullName) {
        guestResult.textContent = "Enter a valid name"
        return
    }
    const email = guestEmail.value.trim()
    if (!email) {
        guestResult.textContent = "Enter a valid email"
        return
    }
    const phone = guestPhone.value.trim()
    if (!phone) {
        guestResult.textContent = "Enter a valid phone"
        return
    }
    guestResult.textContent = "Adding a guest...";
    try {
        const data = await getJson("/api/guests", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fullName, email, phone }),
        })
        guestName.value = ""
        guestEmail.value = ""
        guestPhone.value = ""
        await loadData()
        guestResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        guestResult.textContent = error.message;
    }
})

guestUpdate.addEventListener("click", async () => {
    const updateObj = {}
    const fullName = guestName.value.trim()
    if (fullName) {updateObj.fullName = fullName}
    const email = guestEmail.value.trim()
    if (email) {updateObj.email = email}
    const phone = guestPhone.value.trim()
    if (phone) {updateObj.phone = phone}
    if (Object.keys(updateObj).length === 0) {
        guestResult.textContent = "Complete the fields you wish to update"
        return
    }
    guestResult.textContent = "Updating a guest...";
    try {
        const data = await getJson("/api/guests" + `?guestId=${chosenGuest}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updateObj),
        })
        guestName.value = ""
        guestEmail.value = ""
        guestPhone.value = ""
        await loadData()
        guestResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        guestResult.textContent = error.message;
    }
})

guestDelete.addEventListener("click", async () => {
    guestResult.textContent = "Deleting a guest...";
    try {
        const data = await getJson("/api/guests" + `?guestId=${chosenGuest}`, {
            method: "DELETE"
        })
        await loadData()
        guestResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        guestResult.textContent = error.message;
    }
})

reservationAdd.addEventListener("click", async () => {
    const roomId = Number(reservationRoomId.value)
    const guestId = Number(reservationGuestId.value)
    const guestCount = Number(reservationGuestCount.value.trim())
    if (!Number.isSafeInteger(guestCount) || guestCount <= 0) {
        reservationResult.textContent = "Enter a valid guest count"
        return
    }
    const checkIn = reservationCheckIn.value.trim()
    if (!checkIn) {
        reservationResult.textContent = "Choose a check-in date"
        return
    }
    const checkOut = reservationCheckOut.value.trim()
    if (!checkOut) {
        reservationResult.textContent = "Choose a check-out date"
        return
    }
    reservationResult.textContent = "Adding a reservation...";
    try {
        const data = await getJson("/api/reservations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomId, guestId, guestCount, checkIn, checkOut }),
        })
        reservationGuestCount.value = ""
        reservationCheckIn.value = ""
        reservationCheckOut.value = ""
        await loadData()
        reservationResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        reservationResult.textContent = error.message;
    }
})

reservationUpdate.addEventListener("click", async () => {
    const updateObj = {}
    const guestCount = Number(reservationGuestCount.value.trim())
    if (Number.isSafeInteger(guestCount) && guestCount > 0) {updateObj.guestCount = guestCount}
    else if (reservationGuestCount.value !== '') {
        reservationResult.textContent = "Enter a valid guest count"
        return
    }
    const checkIn = reservationCheckIn.value.trim()
    if (checkIn) {updateObj.checkIn = checkIn}
    const checkOut = reservationCheckOut.value.trim()
    if (checkOut) {updateObj.checkOut = checkOut}
    if (Object.keys(updateObj).length === 0) {
        reservationResult.textContent = "Complete the fields you wish to update"
        return
    }
    reservationResult.textContent = "Updating a reservation...";
    try {
        const data = await getJson("/api/reservations" + `?reservationId=${chosenReservation}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updateObj),
        })
        reservationGuestCount.value = ""
        reservationCheckIn.value = ""
        reservationCheckOut.value = ""
        await loadData()
        reservationResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        reservationResult.textContent = error.message;
    }
})

reservationDelete.addEventListener("click", async () => {
    reservationResult.textContent = "Deleting a reservation...";
    try {
        const data = await getJson("/api/reservations" + `?reservationId=${chosenReservation}`, {
            method: "DELETE"
        })
        await loadData()
        reservationResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        reservationResult.textContent = error.message;
    }
})


reservationUpdateStatus.addEventListener("click", async () => {
    const status = reservationStatus.value
    if (!status) {
        reservationResult.textContent = "Invalid status chosen"
        return
    }
    reservationResult.textContent = "Updating status of a reservation...";
    try {
        const data = await getJson("/api/reservations" + `?reservationId=${chosenReservation}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({status}),
        })
        await loadData()
        reservationResult.textContent = `${data.message}: ${JSON.stringify(data.value)}`
    } catch (error) {
        reservationResult.textContent = error.message;
    }
})

loadData().catch((error) => {
    refreshResult.textContent = error.message;
})
