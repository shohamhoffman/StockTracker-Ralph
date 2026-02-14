import { useState, useEffect, useCallback, useRef } from 'react';
import { getQuote, getBatchQuotes, getCachedQuote } from '../services/stockService';
import type { StockQuote } from '../types';

const POLL_INTERVAL_MS = 30 * 1000; // 30 seconds

interface UseStockDataOptions {
  symbols: string[];
  pollEnabled?: boolean;
  pollInterval?: number;
}

interface UseStockDataResult {
  quotes: Map<string, StockQuote>;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching and caching stock quotes with automatic polling
 */
export function useStockData({
  symbols,
  pollEnabled = true,
  pollInterval = POLL_INTERVAL_MS,
}: UseStockDataOptions): UseStockDataResult {
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const intervalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const fetchQuotes = useCallback(async () => {
    if (symbols.length === 0) {
      setQuotes(new Map());
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetchedQuotes = await getBatchQuotes(symbols);
      
      if (mountedRef.current) {
        setQuotes(fetchedQuotes);
        setLastUpdated(new Date());
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Failed to fetch stock data');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [symbols]);

  // Initial fetch and polling setup
  useEffect(() => {
    mountedRef.current = true;

    // Check cache first for immediate data
    const cachedQuotes = new Map<string, StockQuote>();
    for (const symbol of symbols) {
      const cached = getCachedQuote(symbol);
      if (cached) {
        cachedQuotes.set(symbol.toUpperCase(), cached);
      }
    }
    if (cachedQuotes.size > 0) {
      setQuotes(cachedQuotes);
    }

    // Fetch fresh data
    fetchQuotes();

    // Set up polling if enabled
    if (pollEnabled && symbols.length > 0) {
      intervalRef.current = window.setInterval(fetchQuotes, pollInterval);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchQuotes, pollEnabled, pollInterval, symbols]);

  const refresh = useCallback(async () => {
    await fetchQuotes();
  }, [fetchQuotes]);

  return {
    quotes,
    loading,
    error,
    lastUpdated,
    refresh,
  };
}

/**
 * Hook for fetching a single stock quote with polling
 */
export function useSingleStockData(
  symbol: string,
  pollEnabled = true
): {
  quote: StockQuote | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
} {
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const intervalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const fetchQuote = useCallback(async () => {
    if (!symbol) {
      setQuote(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetchedQuote = await getQuote(symbol);
      
      if (mountedRef.current) {
        setQuote(fetchedQuote);
        setLastUpdated(new Date());
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Failed to fetch stock data');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [symbol]);

  useEffect(() => {
    mountedRef.current = true;

    // Check cache first
    const cached = getCachedQuote(symbol);
    if (cached) {
      setQuote(cached);
    }

    fetchQuote();

    if (pollEnabled && symbol) {
      intervalRef.current = window.setInterval(fetchQuote, POLL_INTERVAL_MS);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchQuote, pollEnabled, symbol]);

  const refresh = useCallback(async () => {
    await fetchQuote();
  }, [fetchQuote]);

  return {
    quote,
    loading,
    error,
    lastUpdated,
    refresh,
  };
}

export default useStockData;
