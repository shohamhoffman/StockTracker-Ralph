import { useMemo, useEffect, useState } from 'react';
import { TrendingDown, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { getBatchQuotes } from '../../services/stockService';
import { Card } from '../common';
import { SkeletonRow } from '../common/Loading';
import type { StockQuote } from '../../types';

interface StockWithLoss {
  symbol: string;
  companyName: string;
  quantity: number;
  averagePurchasePrice: number;
  currentPrice: number;
  gainLoss: number;
  gainLossPercent: number;
}

export function TopLosers() {
  const { holdings } = usePortfolio();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchQuotes() {
      if (holdings.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const symbols = holdings.map((h) => h.symbol);
        const fetchedQuotes = await getBatchQuotes(symbols);
        setQuotes(fetchedQuotes);
      } catch (err) {
        console.error('Failed to fetch quotes:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchQuotes();
  }, [holdings]);

  const topLosers = useMemo((): StockWithLoss[] => {
    if (holdings.length === 0 || quotes.size === 0) return [];

    const stocksWithLosses: StockWithLoss[] = holdings.map((holding) => {
      const quote = quotes.get(holding.symbol);
      const currentPrice = quote?.currentPrice ?? holding.averagePurchasePrice;
      const gainLoss = (currentPrice - holding.averagePurchasePrice) * holding.quantity;
      const gainLossPercent = 
        holding.averagePurchasePrice > 0
          ? ((currentPrice - holding.averagePurchasePrice) / holding.averagePurchasePrice) * 100
          : 0;

      return {
        symbol: holding.symbol,
        companyName: holding.companyName,
        quantity: holding.quantity,
        averagePurchasePrice: holding.averagePurchasePrice,
        currentPrice,
        gainLoss,
        gainLossPercent,
      };
    });

    // Sort by loss percent ascending (most negative first) and filter negative
    return stocksWithLosses
      .filter((s) => s.gainLossPercent < 0)
      .sort((a, b) => a.gainLossPercent - b.gainLossPercent)
      .slice(0, 5);
  }, [holdings, quotes]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const handleStockClick = (symbol: string) => {
    navigate(`/portfolio?stock=${symbol}`);
  };

  return (
    <Card padding="lg">
      <div className="flex items-center space-x-2 mb-4">
        <TrendingDown className="h-5 w-5 text-red-600" />
        <h3 className="text-lg font-semibold text-gray-900">Top Losers</h3>
      </div>

      {isLoading && holdings.length > 0 ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : topLosers.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-4">
          {holdings.length === 0 ? 'No stocks yet' : 'No losers in your portfolio'}
        </p>
      ) : (
        <div className="space-y-2">
          {topLosers.map((stock) => (
            <button
              key={stock.symbol}
              onClick={() => handleStockClick(stock.symbol)}
              className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{stock.symbol}</p>
                <p className="text-sm text-gray-500 truncate">{stock.companyName}</p>
              </div>
              <div className="text-right ml-4">
                <p className="font-medium text-gray-900">{formatCurrency(stock.currentPrice)}</p>
                <p className="text-sm text-red-600 font-medium">
                  {formatPercent(stock.gainLossPercent)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400 ml-2 flex-shrink-0" />
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
