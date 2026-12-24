import { ticketNo } from '../format.js';

// The yellow ticket-number tab used across the app
export default function Ticket({ id, large = false }) {
  return <span className={`ticket ${large ? 'ticket-lg' : ''}`}>{ticketNo(id)}</span>;
}
