import Ticket from '../components/Ticket.jsx';

// Left: what the system is for. Right: the form.
export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <section className="auth-art">
        <div>
          <h1>Report it once. Track it until it’s fixed.</h1>
          <p>Broken fan, dead lab PC, Wi-Fi down in the library? Log the problem here
             and follow every step until maintenance closes it.</p>
          <div className="auth-tickets" aria-hidden="true">
            <div className="auth-ticket"><Ticket id={1042} /><span>Projector flickering in C-2, now in progress</span></div>
            <div className="auth-ticket"><Ticket id={1039} /><span>Lab 3 PCs not booting, resolved</span></div>
            <div className="auth-ticket"><Ticket id={1036} /><span>Broken chairs in B-5, resolved</span></div>
          </div>
        </div>
        <small style={{ color: '#aab6dc' }}>COMSATS University Islamabad, Sahiwal Campus</small>
      </section>
      <section className="auth-form">{children}</section>
    </div>
  );
}
