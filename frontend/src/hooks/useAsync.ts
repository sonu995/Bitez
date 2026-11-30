import { useState, useCallback } from 'react';

export interface AsyncState<T> {
  loading: boolean;
  error: Error | string | null;
  data: T | null;
}

/**
 * Reusable hook for handling asynchronous actions with automatic loading and error state
 */
export function useAsync<T = any, Args extends any[] = any[]>(
  asyncFn: (...args: Args) => Promise<T>
) {
  const [state, setState] = useState<AsyncState<T>>({
    loading: false,
    error: null,
    data: null
  });

  const execute = useCallback(
    async (...args: Args): Promise<T | null> => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      try {
        const result = await asyncFn(...args);
        setState({ loading: false, error: null, data: result });
        return result;
      } catch (err: any) {
        const errorMsg = err?.response?.data?.message || err?.message || 'An error occurred';
        setState({ loading: false, error: errorMsg, data: null });
        return null;
      }
    },
    [asyncFn]
  );

  const reset = useCallback(() => {
    setState({ loading: false, error: null, data: null });
  }, []);

  return {
    ...state,
    execute,
    reset
  };
}

export default useAsync;
