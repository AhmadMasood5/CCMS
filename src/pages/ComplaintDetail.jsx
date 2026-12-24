import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import { STATUSES, formatDate, timeAgo, ticketNo } from '../format.js';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PriorityTag from '../components/PriorityTag.jsx';
import Ticket from '../components/Ticket.jsx';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user, setFlash } = useAuth();
  const { data, error, reload } = useApi(`/complaints/${id}`);
  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [busy, setBusy] = useState(false);
  const backTo = user.role === 'admin' ? '/admin' : '/student';

  if (error) {
    return (
      <div className="empty">
        <h2>{error.status === 403 ? 'This complaint belongs to someone else' : 'Complaint not found'}</h2>
        <p>{error.status === 403 ? 'You can only open complaints you reported.' : 'It may have been removed, or the link is wrong.'}</p>
        <Link className="btn" to={backTo}>Back to complaints</Link>
      </div>
    );
  }
  if (!data) return <p className="loading">Loading complaint…</p>;
  const { complaint: c, history } = data;

  async function update(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/admin/complaints/${id}/status`, { method: 'PUT', body: { status, remarks } });
      setFlash({ type: 'success', text: `Complaint ${ticketNo(id)} moved to ${status}.` });
      setStatus('');
      setRemarks('');
      reload();
    } catch (err) {
      setFlash({ type: 'error', text: err.message });
    }
    setBusy(false);
  }

  return (
    <>
      <Link className="back" to={backTo}><Icon name="back" size={18} />{user.role === 'admin' ? 'All complaints' : 'My complaints'}</Link>
      <div className="detail">
        <article className="panel">
          <div style={{ padding: '24px 24px 0' }}>
            <div className="detail-head">
              <Ticket id={c.complaint_id} large />
              <StatusBadge status={c.status} />
              <PriorityTag priority={c.priority} />
            </div>
            <h1>{c.title}</h1>
          </div>
          <dl className="facts">
            <div><dt>Category</dt><dd>{c.category}</dd></div>
            <div><dt>Location</dt><dd>{c.location}</dd></div>
            <div><dt>Reported by</dt><dd>{c.student_name}{' '}<small className="muted">({c.reg_no})</small></dd></div>
            <div><dt>Reported</dt><dd>{formatDate(c.created_at)}</dd></div>
            <div><dt>Last update</dt><dd>{timeAgo(c.updated_at)}</dd></div>
          </dl>
          <p className="desc">{c.description}</p>
        </article>

        <aside className="panel">
          <div className="panel-head"><h3>Progress</h3><small className="muted">{history.length} update{history.length > 1 ? 's' : ''}</small></div>
          <ol className="timeline">
            {history.map((h) => (
              <li key={h.history_id} className={`s-${h.new_status.replace(' ', '')}`} style={{ background: 'none' }}>
                <span className="dot" />
                <b style={{ color: 'var(--ink)' }}>{h.old_status ? `Moved to ${h.new_status}` : 'Complaint reported'}</b>
                <span className="when">{formatDate(h.changed_at)}, by {h.changed_by_name}</span>
                {h.remarks && h.old_status && <p className="remark">{h.remarks}</p>}
              </li>
            ))}
          </ol>

          {user.role === 'admin' && (
            <form className="status-form" onSubmit={update}>
              <h3 style={{ marginBottom: 12 }}>Update status</h3>
              <div className="status-choices" role="radiogroup" aria-label="New status">
                {STATUSES.map((s) => (
                  <label key={s} className={`s-${s.replace(' ', '')}`} style={{ background: 'none' }}>
                    <input type="radio" name="status" value={s} checked={status === s}
                           disabled={s === c.status} onChange={() => setStatus(s)} />
                    <span>{s}{s === c.status ? ' (now)' : ''}</span>
                  </label>
                ))}
              </div>
              <div className="field">
                <label htmlFor="rem">Note for the student <span className="hint">Optional. Shown in the progress list.</span></label>
                <input id="rem" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Electrician assigned" />
              </div>
              <button className="btn" type="submit" disabled={!status || busy}>
                {status ? `Move to ${status}` : 'Choose a new status'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
