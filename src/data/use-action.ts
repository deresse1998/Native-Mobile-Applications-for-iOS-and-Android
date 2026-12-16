import { useCallback, useState } from 'react';

import { ApiError } from '@/api/client';
import { t } from '@/i18n';

/**
 * Runs one button action at a time and keeps the server's message (already written for
 * members) to show next to the button. `run` returns true when the action worked.
 */
export function useAction() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);

  const run = useCallback(async (key: string, action: () => Promise<unknown>) => {
    setBusy(key);
    setError(null);
    try {
      await action();
      return true;
    } catch (e) {
      setError({ key, message: e instanceof ApiError ? e.message : t('error.generic') });
      return false;
    } finally {
      setBusy(null);
    }
  }, []);

  return { busy, error, run, errorFor: (key: string) => (error?.key === key ? error.message : null) };
}
