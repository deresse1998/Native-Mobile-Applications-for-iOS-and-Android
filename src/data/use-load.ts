import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/api/client';
import { t } from '@/i18n';

type State<T> = { data: T | null; error: string | null; loading: boolean; refreshing: boolean };

/**
 * Loads data for a screen, with pull-to-refresh. `load` must be stable (wrap it in useCallback
 * or pass a function from a stable object) or it reloads on every render.
 */
export function useLoad<T>(load: (() => Promise<T>) | null) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: !!load, refreshing: false });
  const generation = useRef(0);

  const run = useCallback(
    async (refreshing: boolean) => {
      if (!load) return;
      const mine = ++generation.current;
      setState((s) => ({ ...s, loading: !refreshing && s.data === null, refreshing, error: null }));
      try {
        const data = await load();
        if (mine === generation.current) setState({ data, error: null, loading: false, refreshing: false });
      } catch (e) {
        if (mine === generation.current) {
          setState((s) => ({
            ...s,
            error: e instanceof ApiError ? e.message : t('error.generic'),
            loading: false,
            refreshing: false,
          }));
        }
      }
    },
    [load],
  );

  useEffect(() => {
    run(false);
  }, [run]);

  return { ...state, reload: () => run(false), refresh: () => run(true) };
}
