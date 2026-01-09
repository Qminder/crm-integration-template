import {Qminder} from 'qminder-api';
import gql from 'graphql-tag';
import {Ticket} from "./model/ticket";
import {isVIP} from "./crm";

interface TicketCreatedEvent {
    createdTickets: Ticket;
}

async function handleCreatedTicket(ticket: Ticket): Promise<void> {
    console.log(`New visitor in location ${ticket.line.location.name}: ID ${ticket.id}`);
    if (await isVIP(ticket)) {
        console.log(`Visitor with ID ${ticket.id} is VIP. Adding a label`);
        await addVIPLabel(ticket);
    }
}

async function addVIPLabel(ticket: Ticket): Promise<void> {
    await Qminder.Ticket.addLabel(ticket.id, 'VIP');
}

function listenForTickets() {
    console.log('Listening for new visitors from all locations');

    const observable = Qminder.GraphQL
        .subscribe<TicketCreatedEvent>(gql`subscription { createdTickets {
              id 
              firstName 
              lastName
              line {
                location {
                  name
                }
              }
          }
          }`);

    observable.subscribe((event) =>
        handleCreatedTicket(event.createdTickets)
    );
}

async function run() {
    if (!process.env.API_KEY) {
        console.error('Please set API key first by executing "export API_KEY=XXX"');
        console.error(
            'More information: https://developer.qminder.com/reference/overview',
        );
        throw new Error('API key is not set');
    }

    Qminder.setKey(process.env.API_KEY);

    console.log('Example of integrating Qminder with a CRM');
    listenForTickets();
}

run();
