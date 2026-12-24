import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import { PRIORITIES, ticketNo } from '../format.js';
import Icon from '../components/Icon.jsx';
import PriorityTag from '../components/PriorityTag.jsx';

const MIN_DESC = 10;

// Same rules as the server (the server is the real check; see TC-06)
function validate(f) {
  const e = {};
  if (!f.category_id) e.category_id = 'Choose what kind of problem it is.';
  if (!f.location.trim()) e.location = 'Say where the problem is, e.g. Block B, Lab 3.';
  if (!f.title.trim()) e.title = 'Give the problem a short title.';
  if (f.description.trim().length < MIN_DESC) e.description = `Describe the problem in at least ${MIN_DESC} characters.`;
  return e;
}

export default function SubmitComplaint() {
  const { setFlash } = useAuth();
  const navigate = useNavigate();
  const { data: categories } = useApi('/categories');
  const [form, setForm] = useState({ category_id: '', location: '', title: '', description: '', priority: 'Medium' });
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  function set(k, v) {
    const next = { ...form, [k]: v };
    setForm(next);
    if (tried) setErrors(validate(next));
  }

  async function submit(e) {
    e.preventDefault();
    setTried(true);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { complaint_id } = await api('/complaints', { method: 'POST', body: form });
      setFlash({ type: 'success', text: `Complaint ${ticketNo(complaint_id)} submitted. You can follow its progress here.`, path: '/student' });
      navigate('/student');
    } catch (err) {
      setFlash({ type: 'error', text: err.message });
      setBusy(false);
    }
  }

  const cat = categories?.find((c) => String(c.category_id) === String(form.category_id));

  return (
    <>
      <Link className="back" to="/student"><Icon name="back" size={18} />My complaints</Link>
      <div className="page-head">
        <div>
          <h1>Report a problem</h1>
          <p>Tell maintenance what’s wrong and where. You can follow its status afterwards.</p>
        </div>
      </div>

      <div className="form-grid">
        <form className="panel panel-pad" onSubmit={submit} noValidate>
          <fieldset className="field" style={{ border: 0, padding: 0, margin: '0 0 22px' }}>
            <legend style={{ fontWeight: 600, fontSize: '.92rem', marginBottom: 8 }}>What kind of problem is it?</legend>
            <div className="cat-grid">
              {categories?.map((c) => (
                <label key={c.category_id} className="cat-tile">
                  <input type="radio" name="category" value={c.category_id}
                         checked={String(form.category_id) === String(c.category_id)}
                         onChange={(e) => set('category_id', e.target.value)} />
                  <span><Icon name={c.name} size={26} />{c.name === 'Internet Connectivity' ? 'Internet' : c.name}</span>
                </label>
              ))}
            </div>
            {errors.category_id && <p className="field-error">{errors.category_id}</p>}
          </fieldset>

          <div className="field">
            <label htmlFor="loc">Where is it?</label>
            <input id="loc" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Block B, Lab 3" />
            {errors.location && <p className="field-error">{errors.location}</p>}
          </div>
          <div className="field">
            <label htmlFor="title">Short title</label>
            <input id="title" value={form.title} maxLength={100} onChange={(e) => set('title', e.target.value)}
                   placeholder="Ceiling fan not working" />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>
          <div className="field">
            <label htmlFor="desc">What’s wrong? <span className="counter">{form.description.trim().length} characters</span></label>
            <textarea id="desc" value={form.description} onChange={(e) => set('description', e.target.value)}
                      placeholder="What happens, since when, and anything maintenance should know." />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>
          <div className="field">
            <p style={{ fontWeight: 600, fontSize: ".92rem", marginBottom: 6 }}>How urgent is it?</p>
            <div className="seg" role="radiogroup" aria-label="Priority">
              {PRIORITIES.map((p) => (
                <label key={p}>
                  <input type="radio" name="priority" value={p} checked={form.priority === p}
                         onChange={() => set('priority', p)} />
                  <span>{p}</span>
                </label>
              ))}
            </div>
            <span className="hint">Use High for safety risks such as sparking sockets or exposed wires.</span>
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</button>
        </form>

        <aside className="panel panel-pad preview" aria-label="Preview">
          <h3>Your complaint</h3>
          <dl>
            <div><dt>Category</dt><dd>{cat ? cat.name : '–'}</dd></div>
            <div><dt>Location</dt><dd>{form.location || '–'}</dd></div>
            <div><dt>Title</dt><dd>{form.title || '–'}</dd></div>
            <div><dt>Priority</dt><dd><PriorityTag priority={form.priority} /></dd></div>
            <div><dt>Starts as</dt><dd>Pending, until an administrator reviews it</dd></div>
          </dl>
        </aside>
      </div>
    </>
  );
}
