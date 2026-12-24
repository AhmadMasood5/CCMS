import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { STATUSES, PRIORITY_RANK, STATUS_RANK, formatDate, timeAgo } from '../format.js';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PriorityTag from '../components/PriorityTag.jsx';
import Ticket from '../components/Ticket.jsx';

const COLUMNS = [
  ['complaint_id', 'Ticket'], ['title', 'Problem'], ['student_name', 'Reported by'],
  ['priority', 'Priority'], ['status', 'Status'], ['created_at', 'Reported'],
];

function compare(a, b, key) {
  if (key === 'priority') return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (key === 'status') return STATUS_RANK[a.status] - STATUS_RANK[b.status];
  if (key === 'complaint_id') return a.complaint_id - b.complaint_id;
  return String(a[key]).localeCompare(String(b[key]));
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ key: 'complaint_id', dir: -1 });

  // search as you type, after a short pause
  useEffect(() => {
    const t = setTimeout(() => setQ(typed), 250);
    return () => clearTimeout(t);
  }, [typed]);

  const { data: categories } = useApi('/categories');
  const { data: all } = useApi('/admin/complaints'); // for tab counts and the attention banner
  const { data: rows } = useApi(`/admin/complaints?${new URLSearchParams({ status, category, q })}`);

  const counts = useMemo(() => {
    const c = { '': all?.length ?? 0 };
    STATUSES.forEach((s) => { c[s] = all?.filter((x) => x.status === s).length ?? 0; });
    return c;
  }, [all]);
  const urgent = all?.filter((c) => c.priority === 'High' && c.status === 'Pending').length ?? 0;

  const sorted = useMemo(
    () => (rows ? [...rows].sort((a, b) => compare(a, b, sort.key) * sort.dir) : null),
    [rows, sort],
  );
  const toggleSort = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Complaints</h1>
          <p>{counts.Pending} waiting for review, {counts['In Progress']} being worked on.</p>
        </div>
      </div>

      {urgent > 0 && (
        <div className="attention" role="status">
          <Icon name="Electricity" size={18} />
          {urgent} high-priority complaint{urgent > 1 ? 's are' : ' is'} still pending.
          <button onClick={() => { setStatus('Pending'); setSort({ key: 'priority', dir: -1 }); }}>Show them</button>
        </div>
      )}

      <div className="tabs" role="tablist">
        {[['', 'All'], ...STATUSES.map((s) => [s, s])].map(([value, label]) => (
          <button key={label} role="tab" aria-selected={status === value} className={status === value ? 'on' : ''}
                  onClick={() => setStatus(value)}>
            {label}<span className="count">{counts[value]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Search complaints"
                 placeholder="Search by title, location or registration number" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories?.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
        {(status || category || typed) && (
          <button className="btn btn-ghost" onClick={() => { setStatus(''); setCategory(''); setTyped(''); }}>Clear filters</button>
        )}
      </div>

      {!sorted ? <p className="loading">Loading complaints…</p> : sorted.length === 0 ? (
        <div className="empty">
          <h2>No complaints match</h2>
          <p>Try another status tab, a different category, or a shorter search.</p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {COLUMNS.map(([key, label]) => (
                    <th key={key} aria-sort={sort.key === key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
                      <button className={sort.key === key ? 'sorted' : ''} onClick={() => toggleSort(key)}>
                        {label}<Icon name="sort" size={14} />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((c) => (
                  <tr key={c.complaint_id} onClick={() => navigate(`/complaints/${c.complaint_id}`)}
                      tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/complaints/${c.complaint_id}`)}>
                    <td><Ticket id={c.complaint_id} /></td>
                    <td>{c.title}<span className="sub">{c.category}, {c.location}</span></td>
                    <td>{c.student_name}<span className="sub">{c.reg_no}</span></td>
                    <td><PriorityTag priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td title={formatDate(c.created_at)}>{timeAgo(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="result-count">Showing {sorted.length} of {counts['']} complaints. Click a row to open it.</p>
        </>
      )}
    </>
  );
}
