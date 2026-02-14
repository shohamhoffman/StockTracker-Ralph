import { useState, useEffect, useRef, useCallback } from 'react';
import { getMarketStatus } from '../services/stockService';
import type { MarketStatus } from '../services/stockService';

const MARKET_STATUS_POLL_INTERVAL_MS = 60 * 1000; // 1 minute

interface UseMarketStatusResult {
  status: MarketStatus | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching and polling market status (open/closed)
 */
export function useMarketStatus(pollEnabled = true): UseMarketStatusResult {
  const [status, setStatus] = useState<MarketStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const intervalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const marketStatus = await getMarketStatus();
      
      if (mountedRef.current) {
        setStatus(marketStatus);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Failed to fetch market status');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    fetchStatus();

    if (pollEnabled) {
      intervalRef.current = window.setInterval(fetchStatus, MARKET_STATUS_POLL_INTERVAL_MS);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchStatus, pollEnabled]);

  const refresh = useCallback(async () => {
    await fetchStatus();
  }, [fetchStatus]);

  return {
    status,
    loading,
    error,
    refresh,
  };
}

export default useMarketStatus;
