import { useMemo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useStockData } from '../../hooks';
import { Card, LastUpdated } from '../common';
import { SkeletonCard } from '../common/Loading';

interface PortfolioSummaryProps {
  onNavigateToPortfolio?: () => void;
}

export function PortfolioSummary({ onNavigateToPortfolio }: PortfolioSummaryProps) {
  const { holdings } = usePortfolio();
  const symbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  
  const { quotes, loading: isLoading, error, lastUpdated } = useStockData({
    symbols,
    pollEnabled: holdings.length > 0,
    pollInterval: 30000, // 30 seconds
  });

  const summary = useMemo(() => {
    if (holdings.length === 0 || quotes.size === 0) {
      return {
        totalValue: 0,
        totalCost: 0,
        totalGainLoss: 0,
        totalGainLossPercent: 0,
        stockCount: 0,
      };
    }

    let totalValue = 0;
    let totalCost = 0;

    for (const holding of holdings) {
      const quote = quotes.get(holding.symbol);
      const currentPrice = quote?.currentPrice ?? holding.averagePurchasePrice;
      
      totalValue += currentPrice * holding.quantity;
      totalCost += holding.averagePurchasePrice * holding.quantity;
    }

    const totalGainLoss = totalValue - totalCost;
    const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

    return {
      totalValue,
      totalCost,
      totalGainLoss,
      totalGainLossPercent,
      stockCount: holdings.length,
    };
  }, [holdings, quotes]);

  if (isLoading && holdings.length > 0) {
    return <SkeletonCard className="h-48" />;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const isPositive = summary.totalGainLoss >= 0;

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Portfolio Summary</h2>
          {holdings.length > 0 && <LastUpdated timestamp={lastUpdated} />}
        </div>
        {onNavigateToPortfolio && holdings.length > 0 && (
          <button
            onClick={onNavigateToPortfolio}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View All →
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {holdings.length === 0 ? (
        <div className="text-center py-6">
          <PieChart className="mx-auto h-10 w-10 text-gray-300 mb-2" />
          <p className="text-gray-500 mb-1">No stocks in your portfolio yet</p>
          <p className="text-sm text-gray-400">
            Add stocks from Market Trends to get started
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Total Value */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(summary.totalValue)}
                </p>
              </div>
            </div>
          </div>

          {/* Gain/Loss */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
                {isPositive ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Gain/Loss</p>
                <div className="flex items-baseline space-x-2">
                  <p className={`text-xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(summary.totalGainLoss)}
                  </p>
                  <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    ({formatPercent(summary.totalGainLossPercent)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{summary.stockCount}</p>
              <p className="text-sm text-gray-500">Stocks</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary.totalCost)}
              </p>
              <p className="text-sm text-gray-500">Invested</p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
