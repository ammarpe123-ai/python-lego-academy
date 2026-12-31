import { useEffect, useState } from 'react';
import { pythonRuntime, type RuntimeStatus } from './pythonRuntime';

export function usePythonRuntime() {
  const [status, setStatus] = useState<RuntimeStatus>(() => pythonRuntime.getStatus());
  const [error, setError] = useState<string | undefined>(() => pythonRuntime.getError());

  useEffect(
    () =>
      pythonRuntime.subscribe((nextStatus, nextError) => {
        setStatus(nextStatus);
        setError(nextError);
      }),
    [],
  );

  return {
    status,
    error,
    ensure: pythonRuntime.ensure,
    run: pythonRuntime.run,
    retry: pythonRuntime.retry,
    cancel: pythonRuntime.cancel,
  };
}
