import { useCallback, useEffect, useState } from 'react';

const cache = new Map(); // load function -> its latest answer, so moving between pages doesn't flash

/** Load live data. Shows the last answer at once and refreshes it in the background. */
export default function useLive(load) {
  const [state, setState] = useState(() => ({ data: cache.get(load), error: null }));

  const refresh = useCallback(async () => {
    try {
      const data = await load();
      cache.set(load, data);
      setState({ data, error: null });
    } catch (error) {
      setState((old) => ({ data: old.data, error }));
    }
  }, [load]);

  useEffect(() => { refresh(); }, [refresh]);

  return { ...state, loading: state.data === undefined && !state.error, refresh };
}
