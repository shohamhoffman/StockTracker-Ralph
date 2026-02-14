import { useState, useEffect, useCallback } from 'react';
import { Search, TrendingUp, TrendingDown, AlertCircle, Check, X } from 'lucide-react';
import { Modal, Button, Input, Loading } from '../common';
import { searchSymbols, getQuote } from '../../services/stockService';
import type { SymbolSearchResult } from '../../services/stockService';
import { usePortfolio } from '../../context/PortfolioContext';
import type { TransactionType, StockQuote } from '../../types';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSymbol?: string;
  initialCompanyName?: string;
  initialMode?: TransactionType;
}

export function TradeModal({
  isOpen,
  onClose,
  initialSymbol,
  initialCompanyName,
  initialMode = 'buy',
}: TradeModalProps) {
  const { addStock, sellStock, getHolding, getTotalQuantity } = usePortfolio();
  
  const [mode, setMode] = useState<TransactionType>(initialMode);
  const [symbol, setSymbol] = useState(initialSymbol || '');
  const [companyName, setCompanyName] = useState(initialCompanyName || '');
  const [quantity, setQuantity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SymbolSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setSymbol(initialSymbol || '');
      setCompanyName(initialCompanyName || '');
      setQuantity('');
      setSearchQuery('');
      setSearchResults([]);
      setQuote(null);
      setShowConfirmation(false);
      setError(null);
      setSuccess(false);
    }
  }, [isOpen, initialSymbol, initialCompanyName, initialMode]);

  // Fetch quote when symbol changes
  useEffect(() => {
    if (!symbol) {
      setQuote(null);
      return;
    }

    let mounted = true;
    setQuoteLoading(true);

    getQuote(symbol)
      .then((q) => {
        if (mounted) {
          setQuote(q);
          setError(null);
        }
      })
      .catch((err) => {
        if (mounted) {
          console.error('Failed to fetch quote:', err);
          setError('Failed to fetch current price');
        }
      })
      .finally(() => {
        if (mounted) setQuoteLoading(false);
      });

    return () => { mounted = false; };
  }, [symbol]);

  // Search for stocks
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.length < 1) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await searchSymbols(query);
      setSearchResults(results);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setSearching(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery && mode === 'buy' && !symbol) {
        handleSearch(searchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, mode, symbol, handleSearch]);

  const handleSelectStock = (result: SymbolSearchResult) => {
    setSymbol(result.symbol);
    setCompanyName(result.description);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleClearStock = () => {
    setSymbol('');
    setCompanyName('');
    setQuote(null);
    setQuantity('');
  };

  const handleQuantityChange = (value: string) => {
    // Only allow positive integers
    const parsed = parseInt(value, 10);
    if (value === '' || (!isNaN(parsed) && parsed > 0)) {
      setQuantity(value);
    }
  };

  const ownedQuantity = symbol ? getTotalQuantity(symbol) : 0;
  const parsedQuantity = parseInt(quantity, 10) || 0;
  const totalCost = quote ? quote.currentPrice * parsedQuantity : 0;

  const validateTrade = (): string | null => {
    if (!symbol) return 'Please select a stock';
    if (!quantity || parsedQuantity <= 0) return 'Please enter a valid quantity';
    if (mode === 'sell' && parsedQuantity > ownedQuantity) {
      return `You can only sell up to ${ownedQuantity} shares`;
    }
    if (!quote) return 'Unable to fetch current price';
    return null;
  };

  const handlePreview = () => {
    const validationError = validateTrade();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setShowConfirmation(true);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);

    try {
      if (!quote) throw new Error('No quote available');

      if (mode === 'buy') {
        addStock(symbol, companyName, parsedQuantity, quote.currentPrice);
      } else {
        sellStock(symbol, parsedQuantity);
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError('Transaction failed. Please try again.');
      console.error('Transaction error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const holding = symbol ? getHolding(symbol) : undefined;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={showConfirmation ? 'Confirm Transaction' : (mode === 'buy' ? 'Buy Stock' : 'Sell Stock')}>
      {success ? (
        <div className="flex flex-col items-center py-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Check className="h-8 w-8 text-success" />
          </div>
          <p className="text-lg font-semibold text-gray-900">Transaction Complete!</p>
          <p className="text-sm text-gray-500 mt-2">
            {mode === 'buy' ? 'Bought' : 'Sold'} {parsedQuantity} shares of {symbol}
          </p>
        </div>
      ) : showConfirmation ? (
        <div className="space-y-6">
          {/* Confirmation Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Transaction Type</span>
              <span className={`font-semibold ${mode === 'buy' ? 'text-success' : 'text-danger'}`}>
                {mode === 'buy' ? 'Buy' : 'Sell'}
              </span>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Stock</span>
              <div className="text-right">
                <span className="font-semibold text-gray-900">{symbol}</span>
                <p className="text-xs text-gray-500">{companyName}</p>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Quantity</span>
              <span className="font-semibold text-gray-900">{parsedQuantity} shares</span>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Price per Share</span>
              <span className="font-semibold text-gray-900">{quote ? formatCurrency(quote.currentPrice) : '-'}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {mode === 'buy' ? 'Total Cost' : 'Total Proceeds'}
                </span>
                <span className="text-xl font-bold text-gray-900">{formatCurrency(totalCost)}</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-danger text-sm bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleCancel} className="flex-1">
              Cancel
            </Button>
            <Button
              variant={mode === 'buy' ? 'primary' : 'danger'}
              onClick={handleConfirm}
              isLoading={submitting}
              className="flex-1"
            >
              Confirm {mode === 'buy' ? 'Purchase' : 'Sale'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Mode Toggle */}
          <div className="flex rounded-lg bg-gray-100 p-1">
            <button
              onClick={() => setMode('buy')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'buy'
                  ? 'bg-white text-success shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingUp className="inline-block h-4 w-4 mr-1" />
              Buy
            </button>
            <button
              onClick={() => setMode('sell')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'sell'
                  ? 'bg-white text-danger shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingDown className="inline-block h-4 w-4 mr-1" />
              Sell
            </button>
          </div>

          {/* Stock Selection */}
          {symbol ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{symbol}</p>
                  <p className="text-sm text-gray-500">{companyName}</p>
                </div>
                <button
                  onClick={handleClearStock}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                  aria-label="Clear stock selection"
                >
                  <X size={18} />
                </button>
              </div>
              {quoteLoading ? (
                <div className="mt-3">
                  <Loading size="sm" />
                </div>
              ) : quote ? (
                <div className="mt-3 flex items-center gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Current Price</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(quote.currentPrice)}</p>
                  </div>
                  <div className={`text-sm font-medium ${quote.change >= 0 ? 'text-success' : 'text-danger'}`}>
                    {quote.change >= 0 ? '+' : ''}{formatCurrency(quote.change)} ({quote.changePercent >= 0 ? '+' : ''}{quote.changePercent.toFixed(2)}%)
                  </div>
                </div>
              ) : null}
              {holding && mode === 'sell' && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">You own</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {holding.quantity} shares @ avg {formatCurrency(holding.averagePurchasePrice)}
                  </p>
                </div>
              )}
            </div>
          ) : mode === 'buy' ? (
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for a stock symbol..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              {searching && (
                <div className="mt-2 flex items-center gap-2 text-gray-500 text-sm">
                  <Loading size="sm" />
                  Searching...
                </div>
              )}
              {searchResults.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-60 overflow-auto">
                  {searchResults.map((result) => (
                    <button
                      key={result.symbol}
                      onClick={() => handleSelectStock(result)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <p className="font-semibold text-gray-900">{result.symbol}</p>
                      <p className="text-sm text-gray-500 truncate">{result.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              Switch to Buy mode or select a stock from your portfolio to sell.
            </p>
          )}

          {/* Quantity Input */}
          {symbol && (
            <div>
              <Input
                label="Quantity"
                type="number"
                min="1"
                max={mode === 'sell' ? ownedQuantity : undefined}
                value={quantity}
                onChange={(e) => handleQuantityChange(e.target.value)}
                placeholder={mode === 'sell' ? `Max: ${ownedQuantity}` : 'Enter number of shares'}
              />
              {mode === 'sell' && ownedQuantity > 0 && (
                <div className="mt-2 flex gap-2">
                  {[25, 50, 75, 100].map((percent) => (
                    <button
                      key={percent}
                      onClick={() => setQuantity(String(Math.floor(ownedQuantity * (percent / 100))))}
                      className="px-3 py-1 text-xs font-medium text-primary-600 bg-primary-50 rounded-full hover:bg-primary-100 transition-colors"
                    >
                      {percent}%
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Order Summary */}
          {symbol && quantity && parsedQuantity > 0 && quote && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-500">
                  {parsedQuantity} {parsedQuantity === 1 ? 'share' : 'shares'} × {formatCurrency(quote.currentPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-700">
                  {mode === 'buy' ? 'Estimated Cost' : 'Estimated Proceeds'}
                </span>
                <span className="text-lg font-bold text-gray-900">{formatCurrency(totalCost)}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-danger text-sm bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              variant={mode === 'buy' ? 'primary' : 'danger'}
              onClick={handlePreview}
              disabled={!symbol || !quantity || parsedQuantity <= 0 || quoteLoading}
              className="flex-1"
            >
              Preview {mode === 'buy' ? 'Purchase' : 'Sale'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default TradeModal;
