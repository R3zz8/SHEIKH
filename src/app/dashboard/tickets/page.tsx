'use client';

import { useState, useCallback } from 'react';
import CreateTicketForm from '@/components/tickets/CreateTicketForm';
import TicketList from '@/components/tickets/TicketList';

const TicketsPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTicketCreated = useCallback(() => {
    setRefreshKey(oldKey => oldKey + 1);
  }, []);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Support Tickets</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-2">Create a New Ticket</h2>
          <CreateTicketForm onTicketCreated={handleTicketCreated} />
        </div>
        <div>
          <TicketList key={refreshKey} />
        </div>
      </div>
    </div>
  );
};

export default TicketsPage;
