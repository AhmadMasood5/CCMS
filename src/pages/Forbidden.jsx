import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Forbidden() {
  const { user } = useAuth();
  return (
    <div className="empty">
      <h2>This page is for administrators</h2>
      <p>You’re logged in as a student, so you can’t open admin pages. Your own complaints are still available.</p>
      <Link className="btn" to={user?.role === 'admin' ? '/admin' : '/student'}>Go to my complaints</Link>
    </div>
  );
}
