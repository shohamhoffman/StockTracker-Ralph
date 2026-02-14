import { TrendingUp, TrendingDown, Briefcase, Calendar } from 'lucide-react';
import { Card } from '../common';
import type { UserProfile, StockHolding, StockQuote } from '../../types';

interface AccountStatsProps {
  user: UserProfile;
  holdings: StockHolding[];
  quotes: Record<string, StockQuote>;
}

export function AccountStats({ user, holdings, quotes }: AccountStatsProps) {
  // Calculate total trades
  const totalBuys = holdings.reduce((sum, h) => sum + h.purchases.length, 0);

  // Calculate portfolio metrics
  const totalHoldings = holdings.length;
  const totalShares = holdings.reduce((sum, h) => sum + h.quantity, 0);

  // Calculate portfolio value and gain/loss
  let totalValue = 0;
  let totalInvested = 0;

  for (const holding of holdings) {
    const quote = quotes[holding.symbol];
    const currentPrice = quote?.currentPrice ?? holding.averagePurchasePrice;
    totalValue += currentPrice * holding.quantity;
    totalInvested += holding.averagePurchasePrice * holding.quantity;
  }

  const totalGainLoss = totalValue - totalInvested;
  const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  // Calculate account age
  const createdAt = new Date(user.createdAt);
  const now = new Date();
  const daysSinceCreation = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  return (
    <Card className="max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Account Summary</h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Portfolio Value */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-4 h-4 text-primary-600" />
            <span className="text-sm text-gray-600">Portfolio Value</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(totalValue)}</p>
        </div>

        {/* Total Gain/Loss */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            {totalGainLoss >= 0 ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : (
              <TrendingDown className="w-4 h-4 text-danger" />
            )}
            <span className="text-sm text-gray-600">Total Gain/Loss</span>
          </div>
          <p className={`text-xl font-bold ${totalGainLoss >= 0 ? 'text-success' : 'text-danger'}`}>
            {totalGainLoss >= 0 ? '+' : ''}{formatCurrency(totalGainLoss)}
            <span className="text-sm font-medium ml-1">
              ({totalGainLossPercent >= 0 ? '+' : ''}{totalGainLossPercent.toFixed(2)}%)
            </span>
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Statistics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalBuys}</p>
            <p className="text-sm text-gray-600">Total Trades</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalHoldings}</p>
            <p className="text-sm text-gray-600">Holdings</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalShares}</p>
            <p className="text-sm text-gray-600">Total Shares</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalInvested)}</p>
            <p className="text-sm text-gray-600">Total Invested</p>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div className="border-t border-gray-100 mt-4 pt-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>
            Member since {formatDate(createdAt)} ({daysSinceCreation} {daysSinceCreation === 1 ? 'day' : 'days'})
          </span>
        </div>
      </div>
    </Card>
  );
}
