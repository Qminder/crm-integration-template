export interface Label {
    value: string;
    color: string;
}

export interface SelectOption {
    title?: string;
}

export interface InputField {
    title?: string;
}

export interface TicketFieldV2 {
    id: string;
    value?: string;
    inputField?: InputField;
    options?: SelectOption[];
}

export interface TicketCreated {
    date: string;
}

export interface Location {
    id: string;
    name: string;
}

export interface Line {
    id: string;
    name: string;
    location: Location;
}

export interface Ticket {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phoneNumber?: string;
    status?: string;
    created?: TicketCreated;
    labels?: Label[];
    fields2?: TicketFieldV2[];
    line: Line;
}
