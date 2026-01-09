import { Qminder } from 'qminder-api';
import gql from 'graphql-tag';
import {Ticket} from "./model/ticket";
import {isVIP} from "./crm";

interface LocationsResponse {
  locations: Location[];
}

interface Location {
  id: string;
  name: string;
}

interface TicketCreatedEvent {
  createdTickets: Ticket;
}

async function findFirstLocationId(): Promise<Location[]> {
  let result: LocationsResponse;
  try {
    result = await Qminder.GraphQL.query(gql`
      {
        locations {
          id
          name
        }
      }
    `);
  } catch (e) {
    throw new Error(`Failed to find locations. Error: ${e.message}`);
  }

  if (result.locations.length < 1) {
    throw new Error('Account does not have any locations');
  }

  console.log(`Found ${result.locations.length} locations`);
  return result.locations;
}

async function handleCreateTicket(ticket: Ticket): Promise<void> {
  console.log(`New visitor in location ${ticket.line.location.name}: ID ${ticket.id}`);
  if (await isVIP(ticket)) {
    console.log(`Visitor with ID ${ticket.id} is VIP. Adding a label`);
    await addVIPLabel(ticket);
  }
}

async function addVIPLabel(ticket: Ticket): Promise<void> {
  await Qminder.Ticket.addLabel(ticket.id, 'VIP');
}

async function listenForTickets(location: Location) {
  console.log(`Listening for new visitors in: ${location.name}`);

  const observable = Qminder.GraphQL
    .subscribe<TicketCreatedEvent>(gql`subscription { createdTickets(locationId: ${location.id}) {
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
    handleCreateTicket(event.createdTickets)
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

  let locations = await findFirstLocationId();
  locations.forEach(listenForTickets);
}

run();
