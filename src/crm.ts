import {Ticket} from "./model/ticket";

export async function isVIP(ticket: Ticket): Promise<boolean> {
    return true;
}
