import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Shell from './components/Shell.jsx';
import Flash from './components/Flash.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import SubmitComplaint from './pages/SubmitComplaint.jsx';
import ComplaintDetail from './pages/ComplaintDetail.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Summary from './pages/Summary.jsx';
import Forbidden from './pages/Forbidden.jsx';

// Role-based route guard (M1 - access control)
function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Shell>{role && user.role !== role ? <Forbidden /> : children}</Shell>;
}

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
}

function NotFound() {
  const { user } = useAuth();
  const body = (
    <div className="empty">
      <h2>This page doesn’t exist</h2>
      <p>Check the address, or go back to your complaints.</p>
      <Link className="btn" to="/">Go to my complaints</Link>
    </div>
  );
  return user ? <Shell>{body}</Shell> : body;
}

export default function App() {
  return (
    <>
      <Flash />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student" element={<Protected role="student"><StudentDashboard /></Protected>} />
        <Route path="/complaints/new" element={<Protected role="student"><SubmitComplaint /></Protected>} />
        <Route path="/complaints/:id" element={<Protected><ComplaintDetail /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/admin/summary" element={<Protected role="admin"><Summary /></Protected>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
