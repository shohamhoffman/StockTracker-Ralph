/**
 * Stock Service - Provides functions to fetch stock data from Finnhub API
 * 
 * Features:
 * - Client-side caching with 30-second TTL
 * - Request throttling to stay within rate limits
 * - Automatic retry with exponential backoff for rate limit errors
 */
import { finnhubApi, throttledRequest, withRetry } from './api';
import type { StockQuote, CompanyProfile, HistoricalDataPoint, TimeRange } from '../types';

/** Cache time-to-live in milliseconds */
const CACHE_TTL_MS = 30 * 1000; // 30 seconds

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const quoteCache = new Map<string, CacheEntry<StockQuote>>();
const profileCache = new Map<string, CacheEntry<CompanyProfile>>();
const historicalCache = new Map<string, CacheEntry<HistoricalDataPoint[]>>();

/**
 * Check if a cache entry is still valid (within TTL)
 */
function isCacheValid<T>(entry: CacheEntry<T> | undefined): entry is CacheEntry<T> {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_TTL_MS;
}

/**
 * Get cached quote if available and valid
 * @param symbol - Stock ticker symbol (e.g., "AAPL")
 * @returns Cached quote or null if not cached/expired
 */
export function getCachedQuote(symbol: string): StockQuote | null {
  const entry = quoteCache.get(symbol.toUpperCase());
  return isCacheValid(entry) ? entry.data : null;
}

/**
 * Search result from Finnhub symbol search
 */
export interface SymbolSearchResult {
  symbol: string;
  description: string;
  type: string;
}

/**
 * Search for stock symbols matching a query
 * @param query - Search term (company name or symbol)
 * @returns Array of matching symbols (max 10, filtered to Common Stock only)
 */
export async function searchSymbols(query: string): Promise<SymbolSearchResult[]> {
  if (!query || query.length < 1) return [];
  
  return throttledRequest(async () => {
    const response = await withRetry(() =>
      finnhubApi.get('/search', { params: { q: query } })
    );
    
    const results = response.data.result || [];
    return results
      .filter((item: { type: string }) => item.type === 'Common Stock')
      .slice(0, 10)
      .map((item: { symbol: string; description: string; type: string }) => ({
        symbol: item.symbol,
        description: item.description,
        type: item.type,
      }));
  });
}

/**
 * Get real-time quote for a single stock
 * @param symbol - Stock ticker symbol (e.g., "AAPL")
 * @returns Current stock quote with price, change, and day range
 */
export async function getQuote(symbol: string): Promise<StockQuote> {
  const upperSymbol = symbol.toUpperCase();
  
  // Check cache first
  const cached = getCachedQuote(upperSymbol);
  if (cached) return cached;
  
  return throttledRequest(async () => {
    const response = await withRetry(() =>
      finnhubApi.get('/quote', { params: { symbol: upperSymbol } })
    );
    
    const data = response.data;
    const quote: StockQuote = {
      symbol: upperSymbol,
      currentPrice: data.c || 0,
      change: data.d || 0,
      changePercent: data.dp || 0,
      highPrice: data.h || 0,
      lowPrice: data.l || 0,
      openPrice: data.o || 0,
      previousClose: data.pc || 0,
      timestamp: new Date(),
    };
    
    // Update cache
    quoteCache.set(upperSymbol, { data: quote, timestamp: Date.now() });
    
    return quote;
  });
}

/**
 * Batch fetch quotes for multiple symbols
 * Uses cache when available and fetches missing quotes in parallel
 * @param symbols - Array of stock ticker symbols
 * @returns Map of symbol to quote
 */
export async function getBatchQuotes(symbols: string[]): Promise<Map<string, StockQuote>> {
  const results = new Map<string, StockQuote>();
  const symbolsToFetch: string[] = [];
  
  // Check cache for each symbol
  for (const symbol of symbols) {
    const cached = getCachedQuote(symbol);
    if (cached) {
      results.set(symbol.toUpperCase(), cached);
    } else {
      symbolsToFetch.push(symbol);
    }
  }
  
  // Fetch remaining symbols
  const fetchPromises = symbolsToFetch.map(async (symbol) => {
    try {
      const quote = await getQuote(symbol);
      results.set(symbol.toUpperCase(), quote);
    } catch (error) {
      console.error(`Failed to fetch quote for ${symbol}:`, error);
    }
  });
  
  await Promise.all(fetchPromises);
  return results;
}

/**
 * Get company profile information
 * @param symbol - Stock ticker symbol
 * @returns Company profile with name, sector, market cap, etc.
 */
export async function getCompanyProfile(symbol: string): Promise<CompanyProfile> {
  const upperSymbol = symbol.toUpperCase();
  
  // Check cache first
  const cacheEntry = profileCache.get(upperSymbol);
  if (isCacheValid(cacheEntry)) return cacheEntry.data;
  
  return throttledRequest(async () => {
    const response = await withRetry(() =>
      finnhubApi.get('/stock/profile2', { params: { symbol: upperSymbol } })
    );
    
    const data = response.data;
    const profile: CompanyProfile = {
      symbol: upperSymbol,
      name: data.name || upperSymbol,
      sector: data.finnhubIndustry || 'Unknown',
      industry: data.finnhubIndustry || 'Unknown',
      marketCap: data.marketCapitalization || 0,
      logo: data.logo || '',
      webUrl: data.weburl || '',
    };
    
    // Update cache
    profileCache.set(upperSymbol, { data: profile, timestamp: Date.now() });
    
    return profile;
  });
}

/**
 * Get time range parameters for historical data API call
 * Determines resolution (candle size) based on time range:
 * - 1D: 5-minute candles
 * - 1W: 1-hour candles
 * - 1M/3M: Daily candles
 * - 1Y: Weekly candles
 */
function getTimeRangeParams(range: TimeRange): { resolution: string; from: number; to: number } {
  const now = Math.floor(Date.now() / 1000);
  let from: number;
  let resolution: string;
  
  switch (range) {
    case '1D':
      from = now - 24 * 60 * 60;
      resolution = '5'; // 5-minute intervals
      break;
    case '1W':
      from = now - 7 * 24 * 60 * 60;
      resolution = '60'; // 1-hour intervals
      break;
    case '1M':
      from = now - 30 * 24 * 60 * 60;
      resolution = 'D'; // Daily
      break;
    case '3M':
      from = now - 90 * 24 * 60 * 60;
      resolution = 'D'; // Daily
      break;
    case '1Y':
      from = now - 365 * 24 * 60 * 60;
      resolution = 'W'; // Weekly
      break;
    default:
      from = now - 30 * 24 * 60 * 60;
      resolution = 'D';
  }
  
  return { resolution, from, to: now };
}

/**
 * Get historical candle data for charts
 * @param symbol - Stock ticker symbol
 * @param range - Time range ('1D', '1W', '1M', '3M', '1Y')
 * @returns Array of OHLCV data points
 */
export async function getHistoricalCandles(
  symbol: string,
  range: TimeRange = '1M'
): Promise<HistoricalDataPoint[]> {
  const upperSymbol = symbol.toUpperCase();
  const cacheKey = `${upperSymbol}_${range}`;
  
  // Check cache first
  const cacheEntry = historicalCache.get(cacheKey);
  if (isCacheValid(cacheEntry)) return cacheEntry.data;
  
  return throttledRequest(async () => {
    const { resolution, from, to } = getTimeRangeParams(range);
    
    const response = await withRetry(() =>
      finnhubApi.get('/stock/candle', {
        params: { symbol: upperSymbol, resolution, from, to },
      })
    );
    
    const data = response.data;
    
    if (data.s === 'no_data' || !data.t) {
      return [];
    }
    
    const dataPoints: HistoricalDataPoint[] = data.t.map((timestamp: number, index: number) => ({
      timestamp: new Date(timestamp * 1000),
      open: data.o[index],
      high: data.h[index],
      low: data.l[index],
      close: data.c[index],
      volume: data.v[index],
    }));
    
    // Update cache
    historicalCache.set(cacheKey, { data: dataPoints, timestamp: Date.now() });
    
    return dataPoints;
  });
}

/**
 * Market status response
 */
export interface MarketStatus {
  isOpen: boolean;
  exchange: string;
  holiday?: string;
}

/**
 * Get current market status (open/closed)
 * @returns Market status for US exchange
 */
export async function getMarketStatus(): Promise<MarketStatus> {
  return throttledRequest(async () => {
    const response = await withRetry(() =>
      finnhubApi.get('/stock/market-status', { params: { exchange: 'US' } })
    );
    
    const data = response.data;
    return {
      isOpen: data.isOpen || false,
      exchange: data.exchange || 'US',
      holiday: data.holiday,
    };
  });
}

/**
 * Clear all caches (useful for manual refresh)
 */
export function clearCache(): void {
  quoteCache.clear();
  profileCache.clear();
  historicalCache.clear();
}

/**
 * Clear cache for a specific symbol
 * @param symbol - Stock ticker symbol to clear from cache
 */
export function clearSymbolCache(symbol: string): void {
  const upperSymbol = symbol.toUpperCase();
  quoteCache.delete(upperSymbol);
  profileCache.delete(upperSymbol);
  // Clear all historical cache entries for this symbol
  for (const key of historicalCache.keys()) {
    if (key.startsWith(upperSymbol)) {
      historicalCache.delete(key);
    }
  }
}
