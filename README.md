# StockTracker

A lightweight React-based web application for managing a virtual stock portfolio, tracking real-time market trends via the Finnhub API, and visualizing stock performance through interactive charts.

## Features

- **Portfolio Management**: Track virtual stock holdings with buy/sell functionality
- **Real-time Market Data**: Live stock quotes via Finnhub API with 30-second auto-refresh
- **Interactive Charts**: Historical price charts with multiple time ranges (1D, 1W, 1M, 3M, 1Y)
- **Market Trends**: Sector-based stock display with trending stocks
- **Profile Customization**: Editable user profile with avatar support
- **Responsive Design**: Mobile-first design with desktop optimization
- **Offline Support**: Graceful offline handling with local data persistence

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Finnhub API key (free tier available)

### Getting a Finnhub API Key

1. Visit [Finnhub.io](https://finnhub.io/)
2. Sign up for a free account
3. Navigate to your dashboard to find your API key
4. The free tier allows 60 API calls/minute

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd stock-tracker

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your Finnhub API key to .env
# VITE_FINNHUB_API_KEY=your_api_key_here
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FINNHUB_API_KEY` | Your Finnhub API key | Yes |

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run TypeScript type checking
npm run typecheck

# Run tests
npm run test

# Run ESLint
npm run lint
```

## Project Structure

```
src/
├── components/
│   ├── charts/       # Recharts-based chart components
│   ├── common/       # Reusable UI components (Button, Card, Modal, etc.)
│   ├── home/         # Home page components (PortfolioSummary, SectorTrends)
│   ├── layout/       # Layout components (Header, Footer, Navigation)
│   ├── portfolio/    # Portfolio page components (StockCard, TradeModal)
│   └── profile/      # Profile page components
├── context/          # React Context providers (Auth, Portfolio)
├── hooks/            # Custom React hooks
├── pages/            # Page components
├── services/         # API service layer
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## Key Concepts

### Portfolio Calculations

**Gain/Loss Percentage**:
```
gainLossPercent = ((currentPrice - averagePurchasePrice) / averagePurchasePrice) * 100
```

### FIFO Selling (First In, First Out)

When selling shares, the app uses FIFO accounting:
- Shares from the earliest purchases are sold first
- Each purchase is tracked with its own price and quantity
- The average purchase price is recalculated after each sale

Example: If you bought 10 shares at $100 and 10 shares at $120, then sell 15 shares:
1. First 10 shares sold from the $100 purchase (exhausted)
2. Remaining 5 shares sold from the $120 purchase
3. You still own 5 shares at $120 average

### API Rate Limiting

The app implements several strategies to stay within Finnhub's 60 calls/minute limit:
- Request throttling with queue
- Client-side caching with 30-second TTL
- Batch quote fetching for multiple symbols
- Exponential backoff retry on 429 errors

### Data Persistence

All data is stored in the browser's localStorage:
- `stocktracker_holdings` - Portfolio holdings
- `stocktracker_user` - User profile
- `stocktracker_auth` - Authentication state

## Known Limitations

- **No Backend**: All data is stored locally in the browser
- **No Real Trading**: This is a simulated portfolio tracker
- **API Rate Limits**: Free Finnhub tier limits to 60 calls/minute
- **Market Hours**: Some data may be delayed outside US market hours
- **Browser Storage**: Data is lost if localStorage is cleared

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router 6** - Client-side routing
- **Tailwind CSS 3** - Styling
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **Lucide React** - Icons

## License

This project is for educational purposes.

## API Attribution

Stock data provided by [Finnhub](https://finnhub.io/)
