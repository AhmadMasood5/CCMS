import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

// Toast message. A message with `path` survives navigation to that page;
// any other page change clears it. Success toasts hide themselves after 4 s.
export default function Flash() {
  const { flash, setFlash } = useAuth();
  const { pathname } = useLocation();
  const prev = useRef(pathname);

  useEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;
    if (flash?.path === pathname) setFlash({ type: flash.type, text: flash.text });
    else setFlash(null);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (flash?.type !== 'success') return;
    const t = setTimeout(() => setFlash(null), 4000);
    return () => clearTimeout(t);
  }, [flash]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!flash) return null;
  return (
    <div className={`toast ${flash.type}`} role={flash.type === 'error' ? 'alert' : 'status'}>
      <span>{flash.text}</span>
      <button onClick={() => setFlash(null)} aria-label="Dismiss">×</button>
    </div>
  );
}
