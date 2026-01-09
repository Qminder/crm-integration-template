export interface Ticket {
    id: string;
    firstName: string;
    lastName: string;
    line: {
        location: {
            name: string;
        };
    };
}
