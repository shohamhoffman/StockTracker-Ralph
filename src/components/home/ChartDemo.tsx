import { useState, useEffect, useCallback } from 'react';
import { StockLineChart, TimeRangeSelector } from '../charts';
import { Card, Loading } from '../common';
import { getQuote } from '../../services/stockService';
import type { HistoricalDataPoint, TimeRange, StockQuote } from '../../types';

/**
 * Generate simulated historical data based on current quote
 * This is used because Finnhub free plan doesn't include historical candle data
 */
function generateSimulatedHistory(quote: StockQuote, range: TimeRange): HistoricalDataPoint[] {
  const now = new Date();
  const dataPoints: HistoricalDataPoint[] = [];
  
  let numPoints: number;
  let intervalMs: number;
  
  switch (range) {
    case '1D':
      numPoints = 78; // ~5 min intervals for 6.5h trading day
      intervalMs = 5 * 60 * 1000;
      break;
    case '1W':
      numPoints = 35; // hourly for 5 trading days
      intervalMs = 60 * 60 * 1000;
      break;
    case '1M':
      numPoints = 22; // daily for ~1 month
      intervalMs = 24 * 60 * 60 * 1000;
      break;
    case '3M':
      numPoints = 65; // daily for ~3 months
      intervalMs = 24 * 60 * 60 * 1000;
      break;
    case '1Y':
      numPoints = 52; // weekly for 1 year
      intervalMs = 7 * 24 * 60 * 60 * 1000;
      break;
    default:
      numPoints = 30;
      intervalMs = 24 * 60 * 60 * 1000;
  }
  
  // Work backwards from current price using a random walk
  // Seed the random walk based on symbol for consistency
  const seed = quote.symbol.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const seededRandom = (i: number) => {
    const x = Math.sin(seed + i * 9999) * 10000;
    return x - Math.floor(x);
  };
  
  // Calculate starting price to end at current price
  const volatility = 0.015; // 1.5% daily volatility
  let price = quote.currentPrice;
  const prices: number[] = [price];
  
  for (let i = 1; i < numPoints; i++) {
    const change = (seededRandom(i) - 0.5) * 2 * volatility * price;
    price = price - change; // Go backwards
    prices.unshift(price);
  }
  
  // Generate data points
  for (let i = 0; i < numPoints; i++) {
    const timestamp = new Date(now.getTime() - (numPoints - 1 - i) * intervalMs);
    const basePrice = prices[i];
    const dayVolatility = volatility * 0.5;
    
    dataPoints.push({
      timestamp,
      open: basePrice * (1 + (seededRandom(i * 2) - 0.5) * dayVolatility),
      high: basePrice * (1 + seededRandom(i * 3) * dayVolatility),
      low: basePrice * (1 - seededRandom(i * 4) * dayVolatility),
      close: basePrice,
      volume: Math.floor(1000000 + seededRandom(i * 5) * 5000000),
    });
  }
  
  return dataPoints;
}

interface ChartDemoProps {
  symbol?: string;
  companyName?: string;
}

export function ChartDemo({ symbol = 'AAPL', companyName = 'Apple Inc.' }: ChartDemoProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('1M');
  const [data, setData] = useState<HistoricalDataPoint[]>([]);
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch current quote (available on free plan)
      const quoteData = await getQuote(symbol);
      setQuote(quoteData);
      // Generate simulated history based on quote (free plan doesn't have candle data)
      const simulatedData = generateSimulatedHistory(quoteData, timeRange);
      setData(simulatedData);
    } catch (err) {
      console.error('Failed to fetch quote data:', err);
      setError('Failed to load chart data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [symbol, timeRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Use real quote data for price display
  const currentPrice = quote?.currentPrice ?? null;
  const priceChange = quote?.change ?? null;
  const priceChangePercent = quote?.changePercent ?? null;

  const isPositive = priceChange !== null && priceChange >= 0;

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">{symbol}</h3>
            <span className="text-gray-500">{companyName}</span>
          </div>
          {currentPrice !== null && (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-bold text-gray-900">
                ${currentPrice.toFixed(2)}
              </span>
              {priceChange !== null && priceChangePercent !== null && (
                <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercent.toFixed(2)}%)
                </span>
              )}
            </div>
          )}
        </div>
        <TimeRangeSelector
          value={timeRange}
          onChange={setTimeRange}
          disabled={loading}
        />
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-600 mb-2">{error}</p>
          <button
            onClick={fetchData}
            className="text-red-700 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-12">
          <Loading variant="spinner" size="lg" />
        </div>
      ) : (
        <StockLineChart
          data={data}
          height={300}
          timeRange={timeRange}
          showAxis={true}
          showTooltip={true}
        />
      )}
    </Card>
  );
}

export default ChartDemo;
