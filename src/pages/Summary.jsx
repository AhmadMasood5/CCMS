import { useApi } from '../useApi.js';
import { STATUSES, STATUS_COLOR, formatDate } from '../format.js';
import Icon from '../components/Icon.jsx';

const PRIORITY_COLOR = { High: 'var(--rejected)', Medium: '#8a94a6', Low: '#c0c7d2' };

export default function Summary() {
  const { data: s } = useApi('/admin/summary');
  if (!s) return <p className="loading">Building the report…</p>;
  const open = s.by_status.Pending + s.by_status['In Progress'];
  const maxCat = Math.max(1, ...s.by_category.map((r) => r.total));
  const prio = ['High', 'Medium', 'Low'].map((p) => ({ p, n: s.by_priority.find((r) => r.priority === p)?.n ?? 0 }));
  const maxPrio = Math.max(1, ...prio.map((r) => r.n));
  const worst = s.by_category[0];
  const now = new Date();
  const stamp = formatDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toTimeString().slice(0, 5)}`);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Complaint summary report</h1>
          <p>All complaints to date, generated {stamp}.</p>
        </div>
        <button className="btn btn-ghost noprint" onClick={() => window.print()}><Icon name="print" size={18} />Print report</button>
      </div>

      <div className="kpis">
        <div><b>{s.total}</b><span>complaints reported</span></div>
        <div><b>{open}</b><span>still open</span></div>
        <div><b>{s.resolution_rate}%</b><span>resolved</span></div>
      </div>

      <section className="panel panel-pad" style={{ marginBottom: 24 }}>
        <h3>By status</h3>
        <div className="stack" role="img"
             aria-label={STATUSES.map((st) => `${st}: ${s.by_status[st]}`).join(', ')}>
          {STATUSES.map((st) => s.by_status[st] > 0 && (
            <div key={st} style={{ width: `${(100 * s.by_status[st]) / s.total}%`, background: STATUS_COLOR[st] }} />
          ))}
        </div>
        <div className="legend">
          {STATUSES.map((st) => (
            <span key={st}><i style={{ background: STATUS_COLOR[st] }} />{st}: <b>{s.by_status[st]}</b></span>
          ))}
        </div>
      </section>

      <div className="charts">
        <section className="panel">
          <div className="panel-head">
            <h3>By category</h3>
            <div className="legend">
              <span><i style={{ background: '#9fb0de' }} />Reported</span>
              <span><i style={{ background: 'var(--resolved)' }} />Resolved</span>
            </div>
          </div>
          <div className="bars">
            {s.by_category.map((r) => (
              <div className="bar-row" key={r.name}>
                <span className="bar-label"><Icon name={r.name} size={16} />{r.name === 'Internet Connectivity' ? 'Internet' : r.name}</span>
                <span className="bar-track">
                  <span className="bar-fill" style={{ width: `${(100 * r.total) / maxCat}%` }} />
                  <span className="bar-fill resolved" style={{ width: `${(100 * (r.resolved || 0)) / maxCat}%` }} />
                </span>
                <span className="bar-val">{r.total} <small>/ {r.resolved || 0}</small></span>
              </div>
            ))}
          </div>
          {worst?.total > 0 && (
            <p style={{ padding: '0 24px 22px', color: 'var(--ink-2)' }}>
              {worst.name} has the most complaints ({worst.total}), so it is the first place to plan maintenance.
            </p>
          )}
        </section>

        <section className="panel">
          <div className="panel-head"><h3>By priority</h3></div>
          <div className="bars">
            {prio.map(({ p, n }) => (
              <div className="bar-row" key={p} style={{ gridTemplateColumns: '80px 1fr 40px' }}>
                <span className="bar-label">{p}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${(100 * n) / maxPrio}%`, background: PRIORITY_COLOR[p] }} /></span>
                <span className="bar-val">{n}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
