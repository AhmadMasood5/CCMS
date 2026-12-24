import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { useAuth } from './auth.jsx';

// Loads data from the API; logs the user out if the session has expired
export function useApi(path) {
  const { expire } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    api(path)
      .then((d) => { setData(d); setError(null); })
      .catch((e) => (e.status === 401 ? expire() : setError(e)));
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(reload, [reload]);
  return { data, error, reload };
}
