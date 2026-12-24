import { useEffect, useState } from 'react';
import { fetchRooms } from './roomsApi.js';

export const LOAD_STATUS = {
  LOADING: 'loading',
  READY: 'ready',
  FAILED: 'failed',
};

export function useRooms() {
  const [rooms, setRooms] = useState([]);
  const [loadStatus, setLoadStatus] = useState(LOAD_STATUS.LOADING);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    const abortController = new AbortController();

    fetchRooms(abortController.signal)
      .then((loadedRooms) => {
        setRooms(loadedRooms);
        setLoadStatus(LOAD_STATUS.READY);
      })
      .catch((error) => {
        // Leaving the page cancels the request, which is not a failure.
        if (abortController.signal.aborted) return;
        console.error(error);
        setLoadStatus(LOAD_STATUS.FAILED);
      });

    return () => abortController.abort();
  }, [attempt]);

  function reloadRooms() {
    setLoadStatus(LOAD_STATUS.LOADING);
    setAttempt((previousAttempt) => previousAttempt + 1);
  }

  return { rooms, loadStatus, reloadRooms };
}
