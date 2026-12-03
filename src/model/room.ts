export type Room = {
    id: number;
    number: number;
    type: 'single' | 'double' | 'suite';
    capacity: number;
    pricePerNight: number;
}

export function createInitialRooms(): Array<Room> {
    return [
        {id: 1, number: 1, type: 'single', capacity: 1, pricePerNight: 3.99},
        {id: 2, number: 2, type: 'single', capacity: 1, pricePerNight: 4.99},
        {id: 3, number: 3, type: 'double', capacity: 2, pricePerNight: 7.05},
        {id: 4, number: 10, type: 'double', capacity: 4, pricePerNight: 10.33},
        {id: 5, number: 11, type: 'double', capacity: 4, pricePerNight: 11.00},
        {id: 6, number: 20, type: 'suite', capacity: 2, pricePerNight: 21.99},
        {id: 7, number: 21, type: 'suite', capacity: 2, pricePerNight: 33.99},
    ]
}
