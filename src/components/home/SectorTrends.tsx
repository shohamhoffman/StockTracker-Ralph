import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { Card, Button, Loading, SkeletonCard, LastUpdated } from '../common';
import { getQuote, getCompanyProfile, clearCache } from '../../services/stockService';
import { usePortfolio } from '../../context/PortfolioContext';
import { useVisibilityObserver } from '../../hooks';
import type { StockQuote, CompanyProfile } from '../../types';

// Predefined sector stocks for demonstration (Finnhub doesn't have a sector API)
// Limited to 3 stocks per sector to reduce API calls on free plan
const SECTOR_STOCKS: Record<string, string[]> = {
  'Technology': ['AAPL', 'MSFT', 'GOOGL'],
  'Healthcare': ['JNJ', 'UNH', 'PFE'],
  'Financial': ['JPM', 'BAC', 'GS'],
  'Consumer': ['AMZN', 'TSLA', 'HD'],
  'Energy': ['XOM', 'CVX', 'COP'],
};

interface StockWithData {
  symbol: string;
  quote: StockQuote | null;
  profile: CompanyProfile | null;
  loading: boolean;
  error: boolean;
}

interface SectorData {
  name: string;
  stocks: StockWithData[];
  expanded: boolean;
  loading: boolean;
  error: boolean;
  avgChange: number;
}

export function SectorTrends() {
  const [sectors, setSectors] = useState<SectorData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { addStock, getHolding } = usePortfolio();
  
  // Visibility-based polling - only poll when component is visible
  const { ref: containerRef, isVisible } = useVisibilityObserver<HTMLDivElement>();
  const pollIntervalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const fetchSectorData = useCallback(async () => {
    setIsRefreshing(true);

    const sectorPromises = Object.entries(SECTOR_STOCKS).map(async ([sectorName, symbols]) => {
      // Only fetch quotes initially - profiles are loaded lazily when sector is expanded
      const stockPromises = symbols.map(async (symbol) => {
        try {
          const quote = await getQuote(symbol);
          return {
            symbol,
            quote,
            profile: null, // Profile loaded lazily
            loading: false,
            error: false,
          };
        } catch {
          return {
            symbol,
            quote: null,
            profile: null,
            loading: false,
            error: true,
          };
        }
      });

      const stocks = await Promise.all(stockPromises);
      const validStocks = stocks.filter((s) => s.quote && !s.error);
      const avgChange = validStocks.length > 0
        ? validStocks.reduce((sum, s) => sum + (s.quote?.changePercent || 0), 0) / validStocks.length
        : 0;

      return {
        name: sectorName,
        stocks,
        expanded: false,
        loading: false,
        error: validStocks.length === 0,
        avgChange,
      };
    });

    try {
      const sectorData = await Promise.all(sectorPromises);
      // Sort sectors by average change
      sectorData.sort((a, b) => b.avgChange - a.avgChange);
      if (mountedRef.current) {
        setSectors(sectorData);
        setLastUpdated(new Date());
      }
    } catch {
      // Handle overall error
      if (mountedRef.current) {
        setSectors(
          Object.keys(SECTOR_STOCKS).map((name) => ({
            name,
            stocks: [],
            expanded: false,
            loading: false,
            error: true,
            avgChange: 0,
          }))
        );
      }
    }

    if (mountedRef.current) {
      setIsRefreshing(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    mountedRef.current = true;
    
    // Initialize with loading state
    setSectors(
      Object.keys(SECTOR_STOCKS).map((name) => ({
        name,
        stocks: [],
        expanded: false,
        loading: true,
        error: false,
        avgChange: 0,
      }))
    );
    fetchSectorData();
    
    return () => {
      mountedRef.current = false;
    };
  }, [fetchSectorData]);

  // Visibility-based polling - only poll when visible
  useEffect(() => {
    if (isVisible && !isRefreshing) {
      // Start polling when visible
      pollIntervalRef.current = window.setInterval(() => {
        if (mountedRef.current && !isRefreshing) {
          fetchSectorData();
        }
      }, 30000); // Poll every 30 seconds
    } else {
      // Stop polling when not visible
      if (pollIntervalRef.current !== null) {
        window.clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }

    return () => {
      if (pollIntervalRef.current !== null) {
        window.clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [isVisible, isRefreshing, fetchSectorData]);

  const toggleSector = async (sectorName: string) => {
    const sector = sectors.find((s) => s.name === sectorName);
    if (!sector) return;

    // If expanding and profiles not yet loaded, fetch them
    if (!sector.expanded) {
      const needsProfiles = sector.stocks.some((s) => !s.profile && !s.error);
      if (needsProfiles) {
        // Mark sector as loading profiles
        setSectors((prev) =>
          prev.map((s) =>
            s.name === sectorName ? { ...s, expanded: true } : s
          )
        );

        // Fetch profiles for stocks that don't have them
        const updatedStocks = await Promise.all(
          sector.stocks.map(async (stock) => {
            if (stock.profile || stock.error) return stock;
            try {
              const profile = await getCompanyProfile(stock.symbol);
              return { ...stock, profile };
            } catch {
              return stock; // Keep without profile on error
            }
          })
        );

        setSectors((prev) =>
          prev.map((s) =>
            s.name === sectorName ? { ...s, stocks: updatedStocks, expanded: true } : s
          )
        );
        return;
      }
    }

    setSectors((prev) =>
      prev.map((s) =>
        s.name === sectorName ? { ...s, expanded: !s.expanded } : s
      )
    );
  };

  const handleAddToPortfolio = (stock: StockWithData) => {
    if (!stock.quote || !stock.profile) return;
    addStock(
      stock.symbol,
      stock.profile.name,
      1, // Add 1 share by default
      stock.quote.currentPrice
    );
  };

  const handleRefresh = () => {
    clearCache();
    fetchSectorData();
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatPercent = (percent: number) => {
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent.toFixed(2)}%`;
  };

  // Loading state
  if (sectors.length > 0 && sectors.every((s) => s.loading)) {
    return (
      <Card padding="lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Market Trends</h2>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <div ref={containerRef}>
      <Card padding="lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Market Trends</h2>
            <LastUpdated timestamp={lastUpdated} />
          </div>
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="!px-3 !py-1.5 text-sm"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Top performing sectors with trending stocks
        </p>

        <div className="space-y-3">
          {sectors.slice(0, 5).map((sector) => (
            <div
              key={sector.name}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Sector Header */}
              <button
                onClick={() => toggleSector(sector.name)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-900">{sector.name}</span>
                  {sector.loading ? (
                    <Loading size="sm" />
                ) : sector.error ? (
                  <span className="text-xs text-gray-400">Error</span>
                ) : (
                  <span
                    className={`text-sm font-medium ${
                      sector.avgChange >= 0 ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {formatPercent(sector.avgChange)}
                  </span>
                )}
              </div>
              {sector.expanded ? (
                <ChevronUp className="h-5 w-5 text-gray-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-gray-400" />
              )}
            </button>

            {/* Expanded Stock List */}
            {sector.expanded && (
              <div className="p-3 space-y-2 bg-white">
                {sector.loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse flex justify-between py-2">
                        <div className="h-4 bg-gray-200 rounded w-1/4" />
                        <div className="h-4 bg-gray-200 rounded w-1/4" />
                      </div>
                    ))}
                  </div>
                ) : sector.error ? (
                  <div className="flex items-center justify-center py-4 text-gray-500">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    <span className="text-sm">Failed to load sector data</span>
                    <Button
                      variant="secondary"
                      onClick={handleRefresh}
                      className="ml-3 !px-2 !py-1 text-xs"
                    >
                      Retry
                    </Button>
                  </div>
                ) : (
                  sector.stocks.map((stock) => (
                    <div
                      key={stock.symbol}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div>
                          <span className="font-medium text-gray-900">{stock.symbol}</span>
                          {stock.profile && (
                            <p className="text-xs text-gray-500 truncate max-w-[150px]">
                              {stock.profile.name}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {stock.loading ? (
                          <Loading size="sm" />
                        ) : stock.error ? (
                          <span className="text-xs text-gray-400">Error</span>
                        ) : stock.quote ? (
                          <>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">
                                {formatPrice(stock.quote.currentPrice)}
                              </p>
                              <p
                                className={`text-sm ${
                                  stock.quote.changePercent >= 0 ? 'text-success' : 'text-danger'
                                }`}
                              >
                                {formatPercent(stock.quote.changePercent)}
                              </p>
                            </div>
                            <Button
                              variant="secondary"
                              onClick={() => handleAddToPortfolio(stock)}
                              className="!px-2 !py-1 text-xs"
                              disabled={!!getHolding(stock.symbol)}
                              title={getHolding(stock.symbol) ? 'Already in portfolio' : 'Add to Portfolio'}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      </Card>
    </div>
  );
}
