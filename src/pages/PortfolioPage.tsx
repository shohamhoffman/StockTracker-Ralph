import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, RefreshCw, Plus } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useStockData } from '../hooks/useStockData';
import { StockList, StockDetail, TradeModal } from '../components/portfolio';
import { Card, LastUpdated, Button } from '../components/common';
import type { StockHolding, TransactionType } from '../types';

const PortfolioPage = () => {
  const { holdings, getHolding } = usePortfolio();
  const [selectedStock, setSelectedStock] = useState<StockHolding | null>(null);
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [tradeSymbol, setTradeSymbol] = useState<string | undefined>(undefined);
  const [tradeCompanyName, setTradeCompanyName] = useState<string | undefined>(undefined);
  const [tradeMode, setTradeMode] = useState<TransactionType>('buy');
  const symbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  const { quotes, lastUpdated, refresh, loading } = useStockData({ symbols, pollEnabled: true });

  // Calculate portfolio summary
  const summary = useMemo(() => {
    let totalValue = 0;
    let totalCostBasis = 0;

    for (const holding of holdings) {
      const quote = quotes.get(holding.symbol);
      const currentPrice = quote?.currentPrice ?? 0;
      totalValue += currentPrice * holding.quantity;
      totalCostBasis += holding.averagePurchasePrice * holding.quantity;
    }

    const totalGainLoss = totalValue - totalCostBasis;
    const totalGainLossPercent = totalCostBasis > 0 ? (totalGainLoss / totalCostBasis) * 100 : 0;

    return {
      totalValue,
      totalCostBasis,
      totalGainLoss,
      totalGainLossPercent,
      stockCount: holdings.length,
    };
  }, [holdings, quotes]);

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

  const handleStockClick = (symbol: string) => {
    const holding = getHolding(symbol);
    if (holding) {
      setSelectedStock(holding);
    }
  };

  const handleCloseDetail = () => {
    setSelectedStock(null);
  };

  const openBuyModal = (symbol?: string, companyName?: string) => {
    setTradeSymbol(symbol);
    setTradeCompanyName(companyName);
    setTradeMode('buy');
    setTradeModalOpen(true);
  };

  const openSellModal = (symbol: string, companyName: string) => {
    setTradeSymbol(symbol);
    setTradeCompanyName(companyName);
    setTradeMode('sell');
    setTradeModalOpen(true);
  };

  const closeTradeModal = () => {
    setTradeModalOpen(false);
    setTradeSymbol(undefined);
    setTradeCompanyName(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {lastUpdated && <LastUpdated timestamp={lastUpdated} />}
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors disabled:opacity-50 min-h-[44px]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Button onClick={() => openBuyModal()} className="flex items-center gap-2 min-h-[44px]">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Buy Stock</span>
            <span className="sm:hidden">Buy</span>
          </Button>
        </div>
      </div>

      {/* Portfolio Summary Cards */}
      {holdings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Value */}
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-xl font-semibold text-gray-900">
                  {formatCurrency(summary.totalValue)}
                </p>
              </div>
            </div>
          </Card>

          {/* Total Gain/Loss */}
          <Card>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${summary.totalGainLoss >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                {summary.totalGainLoss >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-success" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-danger" />
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Gain/Loss</p>
                <p className={`text-xl font-semibold ${summary.totalGainLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                  {summary.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(summary.totalGainLoss)}
                </p>
              </div>
            </div>
          </Card>

          {/* Gain/Loss Percent */}
          <Card>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${summary.totalGainLossPercent >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                {summary.totalGainLossPercent >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-success" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-danger" />
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500">Return</p>
                <p className={`text-xl font-semibold ${summary.totalGainLossPercent >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatPercent(summary.totalGainLossPercent)}
                </p>
              </div>
            </div>
          </Card>

          {/* Stock Count */}
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <PieChart className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Holdings</p>
                <p className="text-xl font-semibold text-gray-900">
                  {summary.stockCount} {summary.stockCount === 1 ? 'stock' : 'stocks'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Stock List */}
      <StockList holdings={holdings} onStockClick={handleStockClick} onBuy={openBuyModal} onSell={openSellModal} />

      {/* Stock Detail Modal */}
      {selectedStock && (
        <StockDetail holding={selectedStock} onClose={handleCloseDetail} onBuy={openBuyModal} onSell={openSellModal} />
      )}

      {/* Trade Modal */}
      <TradeModal
        isOpen={tradeModalOpen}
        onClose={closeTradeModal}
        initialSymbol={tradeSymbol}
        initialCompanyName={tradeCompanyName}
        initialMode={tradeMode}
      />
    </div>
  );
};

export default PortfolioPage;
