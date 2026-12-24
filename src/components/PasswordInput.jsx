import { useState } from 'react';
import Icon from './Icon.jsx';

export default function PasswordInput({ value, onChange, id, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange}
             autoComplete={autoComplete} required />
      <button type="button" className="pw-toggle" onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}>
        <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </div>
  );
}
