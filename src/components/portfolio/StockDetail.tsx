import { useState, useEffect, useMemo } from 'react';
import { X, TrendingUp, TrendingDown, Minus, RefreshCw, AlertCircle, Plus, MinusCircle } from 'lucide-react';
import { Card, Loading, Button } from '../common';
import { StockLineChart, TimeRangeSelector } from '../charts';
import { getQuote, getHistoricalCandles, getCompanyProfile } from '../../services/stockService';
import type { StockHolding, StockQuote, HistoricalDataPoint, CompanyProfile, TimeRange } from '../../types';

interface StockDetailProps {
  holding: StockHolding;
  onClose: () => void;
  onBuy?: (symbol?: string, companyName?: string) => void;
  onSell?: (symbol: string, companyName: string) => void;
}

export function StockDetail({ holding, onClose, onBuy, onSell }: StockDetailProps) {
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [chartData, setChartData] = useState<HistoricalDataPoint[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('1M');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const [quoteData, profileData, historicalData] = await Promise.all([
          getQuote(holding.symbol),
          getCompanyProfile(holding.symbol),
          getHistoricalCandles(holding.symbol, timeRange),
        ]);

        if (mounted) {
          setQuote(quoteData);
          setProfile(profileData);
          setChartData(historicalData);
        }
      } catch (err) {
        if (mounted) {
          setError('Failed to load stock data. Please try again.');
          console.error('Error fetching stock data:', err);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { mounted = false; };
  }, [holding.symbol]);

  // Fetch chart data when time range changes
  useEffect(() => {
    let mounted = true;

    async function fetchChartData() {
      setChartLoading(true);

      try {
        const data = await getHistoricalCandles(holding.symbol, timeRange);
        if (mounted) {
          setChartData(data);
        }
      } catch (err) {
        console.error('Error fetching chart data:', err);
      } finally {
        if (mounted) {
          setChartLoading(false);
        }
      }
    }

    // Don't refetch on initial load (already fetched above)
    if (!loading) {
      fetchChartData();
    }
    return () => { mounted = false; };
  }, [timeRange, holding.symbol, loading]);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);

    try {
      const [quoteData, profileData, historicalData] = await Promise.all([
        getQuote(holding.symbol),
        getCompanyProfile(holding.symbol),
        getHistoricalCandles(holding.symbol, timeRange),
      ]);

      setQuote(quoteData);
      setProfile(profileData);
      setChartData(historicalData);
    } catch (err) {
      setError('Failed to load stock data. Please try again.');
      console.error('Error fetching stock data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate investment metrics
  const metrics = useMemo(() => {
    if (!quote) return null;

    const currentValue = quote.currentPrice * holding.quantity;
    const totalInvested = holding.averagePurchasePrice * holding.quantity;
    const gainLoss = currentValue - totalInvested;
    const gainLossPercent = totalInvested > 0 ? (gainLoss / totalInvested) * 100 : 0;

    return {
      currentValue,
      totalInvested,
      gainLoss,
      gainLossPercent,
    };
  }, [quote, holding]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatLargeNumber = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return formatCurrency(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const TrendIcon = metrics && metrics.gainLoss > 0 ? TrendingUp : metrics && metrics.gainLoss < 0 ? TrendingDown : Minus;
  const trendColor = metrics && metrics.gainLoss > 0 ? 'text-success' : metrics && metrics.gainLoss < 0 ? 'text-danger' : 'text-gray-500';
  const trendBg = metrics && metrics.gainLoss > 0 ? 'bg-green-100' : metrics && metrics.gainLoss < 0 ? 'bg-red-100' : 'bg-gray-100';

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-detail-title"
        className="relative bg-white shadow-xl w-full h-full sm:rounded-xl sm:max-w-3xl sm:mx-4 sm:h-auto sm:max-h-[90vh] overflow-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-gray-100 gap-3">
          <div className="flex items-center gap-3">
            {profile?.logo && (
              <img
                src={profile.logo}
                alt={`${holding.symbol} logo`}
                className="w-10 h-10 rounded-lg object-contain bg-gray-50"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
            <div>
              <h2 id="stock-detail-title" className="text-xl font-semibold text-gray-900">
                {holding.symbol}
              </h2>
              <p className="text-sm text-gray-500">{holding.companyName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onBuy && (
              <Button
                variant="primary"
                onClick={() => onBuy(holding.symbol, holding.companyName)}
                className="flex items-center gap-1 min-h-[44px] flex-1 sm:flex-none justify-center"
              >
                <Plus className="h-4 w-4" />
                Buy
              </Button>
            )}
            {onSell && (
              <Button
                variant="danger"
                onClick={() => onSell(holding.symbol, holding.companyName)}
                className="flex items-center gap-1 min-h-[44px] flex-1 sm:flex-none justify-center"
              >
                <MinusCircle className="h-4 w-4" />
                Sell
              </Button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Close stock detail"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loading size="lg" />
              <p className="mt-4 text-gray-500">Loading stock data...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
              <p className="text-gray-700 mb-4">{error}</p>
              <button
                onClick={handleRetry}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* Price Info */}
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <p className="text-3xl font-bold text-gray-900">
                    {quote ? formatCurrency(quote.currentPrice) : '-'}
                  </p>
                  {quote && (
                    <p className={`text-sm font-medium ${quote.change >= 0 ? 'text-success' : 'text-danger'}`}>
                      {quote.change >= 0 ? '+' : ''}{formatCurrency(quote.change)} ({formatPercent(quote.changePercent)}) today
                    </p>
                  )}
                </div>
              </div>

              {/* Market Data */}
              {quote && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Open</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(quote.openPrice)}</p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">High</p>
                    <p className="text-lg font-semibold text-success">{formatCurrency(quote.highPrice)}</p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Low</p>
                    <p className="text-lg font-semibold text-danger">{formatCurrency(quote.lowPrice)}</p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Prev Close</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(quote.previousClose)}</p>
                  </Card>
                </div>
              )}

              {/* Company Info */}
              {profile && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Market Cap</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {profile.marketCap ? formatLargeNumber(profile.marketCap * 1e6) : '-'}
                    </p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Sector</p>
                    <p className="text-lg font-semibold text-gray-900 truncate">{profile.sector || '-'}</p>
                  </Card>
                  {profile.webUrl && (
                    <Card className="p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Website</p>
                      <a
                        href={profile.webUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary-600 hover:underline truncate block"
                      >
                        {profile.webUrl.replace(/^https?:\/\/(www\.)?/, '')}
                      </a>
                    </Card>
                  )}
                </div>
              )}

              {/* Chart Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Historical Performance</h3>
                  <TimeRangeSelector
                    value={timeRange}
                    onChange={setTimeRange}
                    disabled={chartLoading}
                  />
                </div>
                <StockLineChart
                  data={chartData}
                  loading={chartLoading}
                  timeRange={timeRange}
                  height={300}
                  referencePrice={holding.averagePurchasePrice}
                />
              </div>

              {/* Investment Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Investment</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Card className={`p-3 ${trendBg}`}>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Current Value</p>
                    <p className={`text-lg font-bold ${trendColor}`}>
                      {metrics ? formatCurrency(metrics.currentValue) : '-'}
                    </p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Total Invested</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {metrics ? formatCurrency(metrics.totalInvested) : '-'}
                    </p>
                  </Card>
                  <Card className={`p-3 ${trendBg}`}>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Gain/Loss</p>
                        <p className={`text-lg font-bold ${trendColor}`}>
                          {metrics ? (metrics.gainLoss >= 0 ? '+' : '') + formatCurrency(metrics.gainLoss) : '-'}
                        </p>
                      </div>
                      {metrics && <TrendIcon className={`h-5 w-5 ${trendColor}`} />}
                    </div>
                  </Card>
                  <Card className={`p-3 ${trendBg}`}>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Return</p>
                    <p className={`text-lg font-bold ${trendColor}`}>
                      {metrics ? formatPercent(metrics.gainLossPercent) : '-'}
                    </p>
                  </Card>
                </div>
              </div>

              {/* Holdings Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Holdings Details</h3>
                <Card>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Shares</p>
                      <p className="text-xl font-semibold text-gray-900">{holding.quantity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average Cost</p>
                      <p className="text-xl font-semibold text-gray-900">{formatCurrency(holding.averagePurchasePrice)}</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Purchase History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase History</h3>
                <Card>
                  <div className="divide-y divide-gray-100">
                    {holding.purchases.length === 0 ? (
                      <p className="text-gray-500 text-sm py-2">No purchase history available</p>
                    ) : (
                      holding.purchases.map((purchase) => (
                        <div key={purchase.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {purchase.quantity} shares @ {formatCurrency(purchase.pricePerShare)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDate(purchase.purchasedAt)}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatCurrency(purchase.quantity * purchase.pricePerShare)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default StockDetail;
