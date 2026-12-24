import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import { STATUSES, STATUS_COLOR, formatDate, timeAgo } from '../format.js';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PriorityTag from '../components/PriorityTag.jsx';
import Ticket from '../components/Ticket.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: complaints } = useApi('/my-complaints');
  const first = user.name.split(' ')[0];

  if (!complaints) return <p className="loading">Loading your complaints…</p>;
  const counts = Object.fromEntries(STATUSES.map((s) => [s, complaints.filter((c) => c.status === s).length]));
  const open = counts.Pending + counts['In Progress'];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {first}</h1>
          <p>{complaints.length === 0
            ? 'You haven’t reported any problems yet.'
            : open === 0 ? 'All your complaints are closed.'
            : `You have ${open} open complaint${open > 1 ? 's' : ''}.`}</p>
        </div>
        <Link className="btn btn-primary" to="/complaints/new"><Icon name="plus" size={18} />Report a problem</Link>
      </div>

      {complaints.length === 0 ? (
        <div className="empty">
          <h2>Nothing reported yet</h2>
          <p>When something on campus is broken, report it here. You can follow its status until it’s fixed.</p>
          <Link className="btn btn-primary" to="/complaints/new">Report a problem</Link>
        </div>
      ) : (
        <>
          <div className="strip">
            {STATUSES.map((s) => (
              <div key={s}>
                <b>{counts[s]}</b>
                <span><i className="s-dot" style={{ color: STATUS_COLOR[s] }} />{s}</span>
              </div>
            ))}
          </div>
          <div className="tickets">
            {complaints.map((c) => (
              <Link key={c.complaint_id} className="ticket-row" to={`/complaints/${c.complaint_id}`}>
                <Ticket id={c.complaint_id} />
                <span className="cat-ico"><Icon name={c.category} /></span>
                <div>
                  <h3>{c.title}</h3>
                  <div className="meta">
                    <span><Icon name="pin" size={14} />{c.location}</span>
                    <span title={formatDate(c.created_at)}>Reported {timeAgo(c.created_at)}</span>
                  </div>
                </div>
                <PriorityTag priority={c.priority} />
                <StatusBadge status={c.status} />
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
