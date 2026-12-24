import { useEffect, useState } from 'react';

export const LOAD_STATUS = {
  LOADING: 'loading',
  READY: 'ready',
  FAILED: 'failed',
};

/**
 * Runs `load` when the page opens, when `load` changes, and after `reload`.
 * `load` must keep the same identity between renders, or it would run forever.
 */
export function useLoader(load) {
  const [attempt, setAttempt] = useState(1);
  const [outcome, setOutcome] = useState({ result: null });

  useEffect(() => {
    const abortController = new AbortController();

    load(abortController.signal)
      .then((result) => {
        setOutcome({ load, attempt, result, loadStatus: LOAD_STATUS.READY });
      })
      .catch((error) => {
        // Leaving the page cancels the request, which is not a failure.
        if (abortController.signal.aborted) return;
        console.error(error);
        setOutcome((previousOutcome) => ({
          load,
          attempt,
          result: previousOutcome.result,
          loadStatus: LOAD_STATUS.FAILED,
          error,
        }));
      });

    return () => abortController.abort();
  }, [load, attempt]);

  // An outcome from an earlier request says nothing about the one running now.
  const isCurrent = outcome.load === load && outcome.attempt === attempt;

  return {
    // The last result stays available, so the page does not go blank on reload.
    result: outcome.result,
    loadStatus: isCurrent ? outcome.loadStatus : LOAD_STATUS.LOADING,
    error: isCurrent ? outcome.error : undefined,
    reload: () => setAttempt((previousAttempt) => previousAttempt + 1),
  };
}
