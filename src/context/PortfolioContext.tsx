/**
 * Portfolio Context - Manages stock holdings with FIFO accounting
 * 
 * Key features:
 * - Tracks individual purchases with timestamps and prices
 * - Uses FIFO (First In, First Out) when selling shares
 * - Persists holdings to localStorage
 * - Recalculates average purchase price after each transaction
 */
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { StockHolding, PurchaseRecord } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface PortfolioState {
  holdings: StockHolding[];
}

type PortfolioAction =
  | { type: 'SET_HOLDINGS'; payload: StockHolding[] }
  | { type: 'ADD_STOCK'; payload: { symbol: string; companyName: string; quantity: number; pricePerShare: number } }
  | { type: 'SELL_STOCK'; payload: { symbol: string; quantity: number } }
  | { type: 'REMOVE_STOCK'; payload: string }
  | { type: 'CLEAR_ALL' };

function portfolioReducer(state: PortfolioState, action: PortfolioAction): PortfolioState {
  switch (action.type) {
    case 'SET_HOLDINGS':
      return { holdings: action.payload };

    case 'ADD_STOCK': {
      const { symbol, companyName, quantity, pricePerShare } = action.payload;
      const existingIndex = state.holdings.findIndex((h) => h.symbol === symbol);

      const newPurchase: PurchaseRecord = {
        id: crypto.randomUUID(),
        quantity,
        pricePerShare,
        purchasedAt: new Date(),
      };

      if (existingIndex >= 0) {
        // Update existing holding
        const existing = state.holdings[existingIndex];
        const newQuantity = existing.quantity + quantity;
        const totalCost = existing.averagePurchasePrice * existing.quantity + pricePerShare * quantity;
        const newAvgPrice = totalCost / newQuantity;

        const updatedHolding: StockHolding = {
          ...existing,
          quantity: newQuantity,
          averagePurchasePrice: newAvgPrice,
          purchases: [...existing.purchases, newPurchase],
        };

        const newHoldings = [...state.holdings];
        newHoldings[existingIndex] = updatedHolding;
        return { holdings: newHoldings };
      } else {
        // Add new holding
        const newHolding: StockHolding = {
          symbol,
          companyName,
          quantity,
          averagePurchasePrice: pricePerShare,
          purchases: [newPurchase],
        };
        return { holdings: [...state.holdings, newHolding] };
      }
    }

    case 'SELL_STOCK': {
      const { symbol, quantity } = action.payload;
      const existingIndex = state.holdings.findIndex((h) => h.symbol === symbol);

      if (existingIndex < 0) return state;

      const existing = state.holdings[existingIndex];
      if (quantity >= existing.quantity) {
        // Remove entire holding
        return { holdings: state.holdings.filter((h) => h.symbol !== symbol) };
      }

      /**
       * FIFO Selling Logic:
       * Remove shares from earliest purchases first.
       * 
       * Example: Own 10 shares at $100 + 10 shares at $120
       * Selling 15 shares:
       * 1. First 10 shares sold from $100 purchase (exhausted)
       * 2. Next 5 shares sold from $120 purchase
       * 3. Remaining: 5 shares at $120 average
       */
      let remainingToSell = quantity;
      const updatedPurchases: PurchaseRecord[] = [];

      for (const purchase of existing.purchases) {
        if (remainingToSell <= 0) {
          updatedPurchases.push(purchase);
        } else if (remainingToSell >= purchase.quantity) {
          remainingToSell -= purchase.quantity;
        } else {
          updatedPurchases.push({
            ...purchase,
            quantity: purchase.quantity - remainingToSell,
          });
          remainingToSell = 0;
        }
      }

      const newQuantity = existing.quantity - quantity;
      // Recalculate average price based on remaining purchases
      const totalCost = updatedPurchases.reduce((sum, p) => sum + p.pricePerShare * p.quantity, 0);
      const newAvgPrice = newQuantity > 0 ? totalCost / newQuantity : 0;

      const updatedHolding: StockHolding = {
        ...existing,
        quantity: newQuantity,
        averagePurchasePrice: newAvgPrice,
        purchases: updatedPurchases,
      };

      const newHoldings = [...state.holdings];
      newHoldings[existingIndex] = updatedHolding;
      return { holdings: newHoldings };
    }

    case 'REMOVE_STOCK':
      return { holdings: state.holdings.filter((h) => h.symbol !== action.payload) };

    case 'CLEAR_ALL':
      return { holdings: [] };

    default:
      return state;
  }
}

interface PortfolioContextType {
  holdings: StockHolding[];
  addStock: (symbol: string, companyName: string, quantity: number, pricePerShare: number) => void;
  sellStock: (symbol: string, quantity: number) => void;
  removeStock: (symbol: string) => void;
  getHolding: (symbol: string) => StockHolding | undefined;
  getTotalQuantity: (symbol: string) => number;
  clearAllHoldings: () => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

interface PortfolioProviderProps {
  children: ReactNode;
}

export function PortfolioProvider({ children }: PortfolioProviderProps) {
  const [persistedHoldings, setPersistedHoldings] = useLocalStorage<StockHolding[]>('stocktracker_holdings', []);
  
  const [state, dispatch] = useReducer(portfolioReducer, { holdings: persistedHoldings });

  // Sync reducer state with localStorage
  useEffect(() => {
    setPersistedHoldings(state.holdings);
  }, [state.holdings, setPersistedHoldings]);

  // Load from localStorage on mount
  useEffect(() => {
    if (persistedHoldings.length > 0 && state.holdings.length === 0) {
      dispatch({ type: 'SET_HOLDINGS', payload: persistedHoldings });
    }
  }, []);

  const addStock = useCallback((symbol: string, companyName: string, quantity: number, pricePerShare: number) => {
    dispatch({ type: 'ADD_STOCK', payload: { symbol, companyName, quantity, pricePerShare } });
  }, []);

  const sellStock = useCallback((symbol: string, quantity: number) => {
    dispatch({ type: 'SELL_STOCK', payload: { symbol, quantity } });
  }, []);

  const removeStock = useCallback((symbol: string) => {
    dispatch({ type: 'REMOVE_STOCK', payload: symbol });
  }, []);

  const getHolding = useCallback((symbol: string) => {
    return state.holdings.find((h) => h.symbol === symbol);
  }, [state.holdings]);

  const getTotalQuantity = useCallback((symbol: string) => {
    const holding = state.holdings.find((h) => h.symbol === symbol);
    return holding?.quantity ?? 0;
  }, [state.holdings]);

  const clearAllHoldings = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const value: PortfolioContextType = {
    holdings: state.holdings,
    addStock,
    sellStock,
    removeStock,
    getHolding,
    getTotalQuantity,
    clearAllHoldings,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextType {
  const context = useContext(PortfolioContext);
  if (context === undefined) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}

export default PortfolioContext;
