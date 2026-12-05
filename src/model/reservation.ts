export type Reservation = {
    id: number;
    roomId: number;
    guestId: number;
    guestCount: number;
    checkIn: string;
    checkOut: string;
    status: 'booked' | 'checked-in' | 'checked-out' | 'cancelled';
}

export type ReservationCreate = Omit<Reservation, 'id' | 'status'>

export type ReservationUpdate = Partial<Pick<Reservation, 'guestCount' | 'checkIn' | 'checkOut'>>

export function createInitialReservations(): Array<Reservation> {
    return [
        {id: 1, roomId: 1, guestId: 1, guestCount: 1, checkIn: '2027-01-01', checkOut: '2027-01-10', status: 'cancelled'},
        {id: 2, roomId: 1, guestId: 1, guestCount: 1, checkIn: '2027-01-02', checkOut: '2027-01-11', status: 'booked'},
        {id: 3, roomId: 7, guestId: 3, guestCount: 2, checkIn: '2026-12-01', checkOut: '2027-01-31', status: 'checked-in'},
        {id: 4, roomId: 6, guestId: 2, guestCount: 1, checkIn: '2026-11-01', checkOut: '2026-11-12', status: 'checked-out'}
    ]
}
