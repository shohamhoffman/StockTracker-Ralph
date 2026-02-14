// User profile information
export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  professionalTitle: string;
  profilePicture: string; // URL or base64 data
  createdAt: Date;
}

// A single stock holding in the portfolio
export interface StockHolding {
  symbol: string;
  companyName: string;
  quantity: number;
  averagePurchasePrice: number;
  purchases: PurchaseRecord[];
}

// Individual purchase record for FIFO tracking
export interface PurchaseRecord {
  id: string;
  quantity: number;
  pricePerShare: number;
  purchasedAt: Date;
}

// Real-time stock quote from Finnhub
export interface StockQuote {
  symbol: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  highPrice: number;
  lowPrice: number;
  openPrice: number;
  previousClose: number;
  timestamp: Date;
}

// Historical data point for charts
export interface HistoricalDataPoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Company profile information
export interface CompanyProfile {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  logo: string;
  webUrl: string;
}

// Application state
export interface AppState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  holdings: StockHolding[];
  totalPortfolioValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
}

// Time range options for charts
export type TimeRange = '1D' | '1W' | '1M' | '3M' | '1Y';

// Sort options for portfolio
export type SortOption = 'name' | 'value' | 'gainLoss';
export type SortDirection = 'asc' | 'desc';

// Transaction type
export type TransactionType = 'buy' | 'sell';

// API error response
export interface ApiError {
  message: string;
  code: string;
  retryAfter?: number;
}
