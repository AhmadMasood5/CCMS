import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from './Icon.jsx';

// Sidebar layout for signed-in users
export default function Shell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user.role === 'admin'
    ? [['/admin', 'list', 'Complaints'], ['/admin/summary', 'chart', 'Summary report']]
    : [['/student', 'list', 'My complaints'], ['/complaints/new', 'plus', 'Report a problem']];
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <span className="brand-mark"><Icon name="wrench" size={18} /></span>
          <span className="brand-text">Campus Fix<small>Complaint &amp; maintenance</small></span>
        </div>
        <nav className="side-nav">
          {links.map(([to, icon, label]) => (
            <NavLink key={to} to={to} end><Icon name={icon} size={18} /><span>{label}</span></NavLink>
          ))}
        </nav>
        <div className="side-user">
          <span className="avatar">{initials}</span>
          <span className="side-user-text">{user.name}<small>{user.role === 'admin' ? 'Administrator' : 'Student'}</small></span>
          <button className="icon-btn" title="Log out" aria-label="Log out"
                  onClick={async () => { await logout(); navigate('/login'); }}>
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
