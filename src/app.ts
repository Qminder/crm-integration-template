import {Qminder} from 'qminder-api';
import gql from 'graphql-tag';
import {Ticket} from "./model/ticket";
import {isVIP} from "./crm";

interface TicketCreatedEvent {
    createdTickets: Ticket;
}

function logTicketDetails(ticket: Ticket): void {
    console.log('='.repeat(60));
    console.log('NEW TICKET CREATED');
    console.log('='.repeat(60));
    console.log(`ID:          ${ticket.id}`);
    console.log(`Name:        ${[ticket.firstName, ticket.lastName].filter(Boolean).join(' ') || 'N/A'}`);
    console.log(`Email:       ${ticket.email || 'N/A'}`);
    console.log(`Phone:       ${ticket.phoneNumber || 'N/A'}`);
    console.log(`Status:      ${ticket.status || 'N/A'}`);
    console.log(`Created:     ${ticket.created?.date || 'N/A'}`);
    console.log(`Line:        ${ticket.line.name} (ID: ${ticket.line.id})`);
    console.log(`Location:    ${ticket.line.location.name} (ID: ${ticket.line.location.id})`);

    if (ticket.labels && ticket.labels.length > 0) {
        console.log(`Labels:      ${ticket.labels.map(l => l.value).join(', ')}`);
    }

    if (ticket.fields2 && ticket.fields2.length > 0) {
        console.log('Custom Fields:');
        ticket.fields2.forEach(field => {
            const title = field.inputField?.title || 'Unknown';
            const value = field.value || field.options?.map(o => o.title).join(', ') || 'N/A';
            console.log(`  - ${title}: ${value}`);
        });
    }

    console.log('='.repeat(60));
    console.log('Full JSON:');
    console.log(JSON.stringify(ticket, null, 2));
    console.log('='.repeat(60));
}

async function handleCreatedTicket(ticket: Ticket): Promise<void> {
    logTicketDetails(ticket);

    if (await isVIP(ticket)) {
        console.log(`[VIP] Marking ticket ${ticket.id} as VIP`);
        await addVIPLabel(ticket);
    }
}

async function addVIPLabel(ticket: Ticket): Promise<void> {
    await Qminder.Ticket.addLabel(ticket.id, 'VIP');
}

function listenForTickets() {
    console.log('Listening for new visitors from all locations');

    const observable = Qminder.GraphQL
        .subscribe<TicketCreatedEvent>(gql`
            subscription {
                createdTickets {
                    id
                    firstName
                    lastName
                    email
                    phoneNumber
                    status
                    created {
                        date
                    }
                    labels {
                        value
                        color
                    }
                    fields2 {
                        id
                        value
                        inputField {
                            title
                        }
                        options {
                            title
                        }
                    }
                    line {
                        id
                        name
                        location {
                            id
                            name
                        }
                    }
                }
            }
        `);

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
