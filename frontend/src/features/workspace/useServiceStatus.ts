import { useEffect, useState } from 'react';

export type ServiceStatus = 'loading' | 'ready' | 'unavailable';

export function useServiceStatus() {
  const [status, setStatus] = useState<ServiceStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/v1/health/ready', { signal: controller.signal });
        const data: unknown = await response.json();
        const ready = response.ok && typeof data === 'object' && data !== null &&
          'status' in data && data.status === 'ready';
        if (!controller.signal.aborted) setStatus(ready ? 'ready' : 'unavailable');
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable');
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  return { status, retry };
}
