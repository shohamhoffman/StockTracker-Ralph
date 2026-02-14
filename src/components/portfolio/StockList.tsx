import { useState, useMemo } from 'react';
import { Search, ArrowUpDown, TrendingUp, TrendingDown, DollarSign, SortAsc } from 'lucide-react';
import { StockCard } from './StockCard';
import { SkeletonCard } from '../common';
import { useStockData } from '../../hooks/useStockData';
import type { StockHolding, SortOption, SortDirection } from '../../types';

interface StockListProps {
  holdings: StockHolding[];
  onStockClick?: (symbol: string) => void;
  onBuy?: (symbol?: string, companyName?: string) => void;
  onSell?: (symbol: string, companyName: string) => void;
}

export function StockList({ holdings, onStockClick, onBuy, onSell }: StockListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const symbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  const { quotes, loading } = useStockData({ symbols, pollEnabled: true });

  // Calculate values for sorting
  const holdingsWithValues = useMemo(() => {
    return holdings.map((holding) => {
      const quote = quotes.get(holding.symbol);
      const currentPrice = quote?.currentPrice ?? 0;
      const currentValue = currentPrice * holding.quantity;
      const costBasis = holding.averagePurchasePrice * holding.quantity;
      const gainLoss = currentValue - costBasis;
      const gainLossPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;

      return {
        ...holding,
        currentValue,
        gainLoss,
        gainLossPercent,
      };
    });
  }, [holdings, quotes]);

  // Filter by search query
  const filteredHoldings = useMemo(() => {
    if (!searchQuery.trim()) return holdingsWithValues;

    const query = searchQuery.toLowerCase().trim();
    return holdingsWithValues.filter(
      (holding) =>
        holding.symbol.toLowerCase().includes(query) ||
        holding.companyName.toLowerCase().includes(query)
    );
  }, [holdingsWithValues, searchQuery]);

  // Sort holdings
  const sortedHoldings = useMemo(() => {
    const sorted = [...filteredHoldings].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = a.symbol.localeCompare(b.symbol);
          break;
        case 'value':
          comparison = a.currentValue - b.currentValue;
          break;
        case 'gainLoss':
          comparison = a.gainLossPercent - b.gainLossPercent;
          break;
        default:
          comparison = 0;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [filteredHoldings, sortBy, sortDirection]);

  const handleSortChange = (newSort: SortOption) => {
    if (sortBy === newSort) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(newSort);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (option: SortOption) => {
    if (sortBy !== option) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === 'asc' ? (
      <SortAsc className="h-4 w-4" />
    ) : (
      <SortAsc className="h-4 w-4 rotate-180" />
    );
  };

  const sortButtons: { option: SortOption; label: string; icon: React.ReactNode }[] = [
    { option: 'name', label: 'Name', icon: <SortAsc className="h-4 w-4" /> },
    { option: 'value', label: 'Value', icon: <DollarSign className="h-4 w-4" /> },
    { option: 'gainLoss', label: 'Gain/Loss', icon: sortedHoldings[0]?.gainLossPercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" /> },
  ];

  if (holdings.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <DollarSign className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No stocks yet</h3>
        <p className="text-gray-500">
          Start building your portfolio by adding stocks from the Market Trends section.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by symbol or company name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>

        {/* Sort Buttons */}
        <div className="flex gap-2">
          {sortButtons.map(({ option, label }) => (
            <button
              key={option}
              onClick={() => handleSortChange(option)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === option
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
              {getSortIcon(option)}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      {searchQuery && (
        <p className="text-sm text-gray-500">
          {filteredHoldings.length} of {holdings.length} stocks
        </p>
      )}

      {/* Stock Cards */}
      {loading && holdings.length > 0 ? (
        <div className="space-y-4">
          {holdings.map((holding) => (
            <SkeletonCard key={holding.symbol} />
          ))}
        </div>
      ) : sortedHoldings.length > 0 ? (
        <div className="space-y-4">
          {sortedHoldings.map((holding) => (
            <StockCard
              key={holding.symbol}
              holding={holding}
              onClick={onStockClick}
              onBuy={onBuy}
              onSell={onSell}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Search className="h-12 w-12 mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No stocks match "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
}

export default StockList;
