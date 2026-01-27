import {Ticket} from "./model/ticket";

export async function isVIP(_ticket: Ticket): Promise<boolean> {
    return true;
}
