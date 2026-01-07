'use client';

import { useState, useEffect } from 'react';
import type { Ticket, Response as TicketResponse, User } from '@prisma/client';
import { TicketStatus } from '@prisma/client';

interface TicketWithDetails extends Ticket {
  user: User;
  responses: TicketResponse[];
}

const AdminTicketDashboard = () => {
  const [tickets, setTickets] = useState<TicketWithDetails[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<TicketWithDetails | null>(null);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/admin/tickets');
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

  const handleResponseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !responseText) return;

    try {
      const response = await fetch(`/api/tickets/${selectedTicket.id}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: responseText }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit response');
      }

      const newResponse = await response.json();
      setTickets(
        tickets.map((t) =>
          t.id === selectedTicket.id ? { ...t, responses: [...t.responses, newResponse] } : t
        )
      );
      setResponseText('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (ticketId: string, status: TicketStatus) => {
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update status');
      }

      const updatedTicket = await response.json();
      setTickets(tickets.map((t) => (t.id === ticketId ? { ...t, status: updatedTicket.status } : t)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin Ticket Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="text-xl font-semibold">All Tickets</h2>
          <div className="space-y-2 mt-2">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`p-2 border rounded-md cursor-pointer ${
                  selectedTicket?.id === ticket.id ? 'bg-indigo-100' : ''
                }`}
                onClick={() => setSelectedTicket(ticket)}
              >
                <p className="font-bold">{ticket.title}</p>
                <p className="text-sm text-gray-600">From: {ticket.user.email}</p>
                <p className="text-sm text-gray-500">Status: {ticket.status}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          {selectedTicket && (
            <div>
              <h2 className="text-xl font-semibold">Ticket Details</h2>
              <div className="p-4 border border-gray-200 rounded-md mt-2">
                <h3 className="text-lg font-semibold">{selectedTicket.title}</h3>
                <p className="text-sm text-gray-500">Status: {selectedTicket.status}</p>
                <p className="mt-2">{selectedTicket.description}</p>
                <div className="mt-4">
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Update Status
                  </label>
                  <select
                    id="status"
                    value={selectedTicket.status}
                    onChange={(e) =>
                      handleStatusChange(selectedTicket.id, e.target.value as TicketStatus)
                    }
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  >
                    {Object.values(TicketStatus).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedTicket.responses && selectedTicket.responses.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-semibold">Responses:</h4>
                    {selectedTicket.responses.map((response) => (
                      <div key={response.id} className="p-2 border-l-2 border-indigo-500">
                        <p>{response.content}</p>
                      </div>
                    ))}
                  </div>
                )}
                <form onSubmit={handleResponseSubmit} className="mt-4">
                  <textarea
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Write a response..."
                  />
                  <button
                    type="submit"
                    className="mt-2 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Submit Response
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTicketDashboard;
