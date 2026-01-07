'use client';

import { useState, useEffect } from 'react';
import type { Ticket, Response as TicketResponse } from '@prisma/client';

interface TicketWithResponses extends Ticket {
  responses: TicketResponse[];
}

const TicketDetails = ({ ticket }: { ticket: TicketWithResponses }) => {
  return (
    <div className="p-4 border border-gray-200 rounded-md">
      <h3 className="text-lg font-semibold">{ticket.title}</h3>
      <p className="text-sm text-gray-500">Status: {ticket.status}</p>
      <p className="mt-2">{ticket.description}</p>
      {ticket.responses && ticket.responses.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="font-semibold">Responses:</h4>
          {ticket.responses.map((response) => (
            <div key={response.id} className="p-2 border-l-2 border-indigo-500">
              <p>{response.content}</p>
              <p className="text-xs text-gray-400">By Admin</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


const TicketList = () => {
  const [tickets, setTickets] = useState<TicketWithResponses[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/tickets');
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to fetch tickets');
        }
        const data = await response.json();
        setTickets(data);
      } catch (err: any) {
        setError(err.message);
      }
    };

    fetchTickets();
  }, []);

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Your Tickets</h2>
      {tickets.length > 0 ? (
        tickets.map((ticket) => <TicketDetails key={ticket.id} ticket={ticket} />)
      ) : (
        <p>You have not created any tickets yet.</p>
      )}
    </div>
  );
};

export default TicketList;
