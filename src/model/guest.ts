export type Guest = {
    id: number;
    fullName: string;
    email: string;
    phone: string;
}

export function createInitialGuests(): Array<Guest> {
    return [
        {id: 1, fullName: 'John Doe', email: 'johndoe@example.com', phone: '1234567'},
        {id: 2, fullName: 'Jane Doe', email: 'janedoe@example.com', phone: '0987654321'},
        {id: 3, fullName: 'Unknown Unknown', email: 'unknown@example.com', phone: '+972530000000'}
    ]
}
