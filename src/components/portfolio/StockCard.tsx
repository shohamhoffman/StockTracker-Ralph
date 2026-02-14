import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Plus, MinusCircle } from 'lucide-react';
import { Card } from '../common';
import { MiniChart } from './MiniChart';
import { useSingleStockData } from '../../hooks/useStockData';
import { getHistoricalCandles } from '../../services/stockService';
import type { StockHolding, HistoricalDataPoint } from '../../types';

interface StockCardProps {
  holding: StockHolding;
  onClick?: (symbol: string) => void;
  onBuy?: (symbol?: string, companyName?: string) => void;
  onSell?: (symbol: string, companyName: string) => void;
}

export function StockCard({ holding, onClick, onBuy, onSell }: StockCardProps) {
  const { quote, loading: quoteLoading } = useSingleStockData(holding.symbol, true);
  const [chartData, setChartData] = useState<HistoricalDataPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    async function fetchChartData() {
      try {
        const data = await getHistoricalCandles(holding.symbol, '1W');
        if (mounted) {
          setChartData(data);
        }
      } catch (error) {
        console.error('Failed to fetch chart data:', error);
      } finally {
        if (mounted) {
          setChartLoading(false);
        }
      }
    }

    fetchChartData();
    return () => { mounted = false; };
  }, [holding.symbol]);

  const currentPrice = quote?.currentPrice ?? 0;
  const currentValue = currentPrice * holding.quantity;
  const costBasis = holding.averagePurchasePrice * holding.quantity;
  const gainLoss = currentValue - costBasis;
  const gainLossPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const TrendIcon = gainLoss > 0 ? TrendingUp : gainLoss < 0 ? TrendingDown : Minus;
  const trendColor = gainLoss > 0 ? 'text-success' : gainLoss < 0 ? 'text-danger' : 'text-gray-500';

  const handleBuyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuy?.(holding.symbol, holding.companyName);
  };

  const handleSellClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSell?.(holding.symbol, holding.companyName);
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => onClick?.(holding.symbol)}
    >
      {/* Mobile Layout (stacked) */}
      <div className="sm:hidden">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900">{holding.symbol}</h3>
              <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
                <TrendIcon className="h-4 w-4" />
                {formatPercent(gainLossPercent)}
              </span>
            </div>
            <p className="text-sm text-gray-500 truncate">{holding.companyName}</p>
          </div>
          {quoteLoading ? (
            <div className="animate-pulse">
              <div className="h-5 w-20 bg-gray-200 rounded" />
            </div>
          ) : (
            <p className="text-lg font-semibold text-gray-900 text-right">
              {formatCurrency(currentValue)}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-xs text-gray-400">
              {holding.quantity} shares @ {formatCurrency(holding.averagePurchasePrice)} avg
            </p>
            {!quoteLoading && (
              <p className={`text-xs font-medium ${trendColor}`}>
                {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)}
              </p>
            )}
          </div>
          {(onBuy || onSell) && (
            <div className="flex gap-1">
              {onBuy && (
                <button
                  onClick={handleBuyClick}
                  className="flex items-center justify-center p-2 text-xs font-medium text-success bg-green-50 rounded hover:bg-green-100 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label={`Buy more ${holding.symbol}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
              {onSell && (
                <button
                  onClick={handleSellClick}
                  className="flex items-center justify-center p-2 text-xs font-medium text-danger bg-red-50 rounded hover:bg-red-100 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label={`Sell ${holding.symbol}`}
                >
                  <MinusCircle className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Layout (horizontal) */}
      <div className="hidden sm:flex items-center justify-between gap-4">
        {/* Stock Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">{holding.symbol}</h3>
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              <TrendIcon className="h-4 w-4" />
              {formatPercent(gainLossPercent)}
            </span>
          </div>
          <p className="text-sm text-gray-500 truncate">{holding.companyName}</p>
          <p className="text-xs text-gray-400 mt-1">
            {holding.quantity} shares @ {formatCurrency(holding.averagePurchasePrice)} avg
          </p>
        </div>

        {/* Mini Chart */}
        <div className="flex-shrink-0">
          <MiniChart data={chartData} loading={chartLoading} width={80} height={32} />
        </div>

        {/* Current Value */}
        <div className="text-right flex-shrink-0">
          {quoteLoading ? (
            <div className="animate-pulse space-y-2">
              <div className="h-5 w-20 bg-gray-200 rounded" />
              <div className="h-4 w-16 bg-gray-200 rounded ml-auto" />
            </div>
          ) : (
            <>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(currentValue)}
              </p>
              <p className={`text-sm font-medium ${trendColor}`}>
                {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)}
              </p>
              <p className="text-xs text-gray-500">
                {formatCurrency(currentPrice)} / share
              </p>
            </>
          )}
        </div>

        {/* Trade Buttons */}
        {(onBuy || onSell) && (
          <div className="flex flex-col gap-1 flex-shrink-0">
            {onBuy && (
              <button
                onClick={handleBuyClick}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-success bg-green-50 rounded hover:bg-green-100 transition-colors min-h-[44px]"
                aria-label={`Buy more ${holding.symbol}`}
              >
                <Plus className="h-3 w-3" />
                Buy
              </button>
            )}
            {onSell && (
              <button
                onClick={handleSellClick}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-danger bg-red-50 rounded hover:bg-red-100 transition-colors min-h-[44px]"
                aria-label={`Sell ${holding.symbol}`}
              >
                <MinusCircle className="h-3 w-3" />
                Sell
              </button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

export default StockCard;
