# Product Requirements Document (PRD)
## StockTracker - Personal Stock Portfolio Management App

**Version:** 1.0  
**Date:** February 12, 2026  
**Author:** PRD Assistant

---

## 1. App Overview and Objectives

### 1.1 Overview
StockTracker is a lightweight React-based web application that allows users to manage their personal stock portfolio, track market trends, and visualize stock performance through interactive charts. The app simulates a stock trading experience where users can "buy" (add) and "sell" (remove) stocks from their portfolio.

### 1.2 Objectives
- Provide an intuitive interface for managing a virtual stock portfolio
- Display real-time stock prices and market data from live APIs
- Visualize stock performance through simple, clean line charts
- Show market trends organized by industry sectors
- Offer a personalized user experience with profile customization

### 1.3 Key Value Proposition
A lightweight, no-backend stock tracking application that provides real market data without the complexity of actual trading platforms. Perfect for learning about stocks, tracking hypothetical investments, or building a demo trading portfolio.

---

## 2. Target Audience

### 2.1 Primary Users
- **Beginner Investors:** Individuals learning about the stock market who want to practice portfolio management without real money
- **Stock Enthusiasts:** People who want to track stocks they're interested in and monitor market trends
- **Developers/Students:** Those building demo projects or learning React development

### 2.2 User Assumptions
- Basic understanding of stocks and trading concepts
- Comfortable using web applications
- Access to a modern web browser (Chrome, Firefox, Safari, Edge)

---

## 3. Core Features and Functionality

### 3.1 Authentication Page
**Purpose:** Provide a simple entry point to the application

**Acceptance Criteria:**
- Display a login form with username and password fields
- Accept any non-empty credentials (dummy authentication)
- Redirect to Home page upon successful "login"
- Store authentication state in React Context
- Show basic form validation (fields cannot be empty)

**Technical Considerations:**
- No actual authentication backend required
- Session persists until browser tab is closed or user logs out
- Optional: Store login state in localStorage for persistence across refreshes

---

### 3.2 Home Page
**Purpose:** Dashboard displaying portfolio highlights and market trends

#### 3.2.1 Portfolio Summary Section
**Features:**
- **Top Profit Stocks:** Display top 5 stocks from user's portfolio with highest percentage gain
- **Top Losing Stocks:** Display top 5 stocks from user's portfolio with highest percentage loss
- Quick stats: Total portfolio value, overall gain/loss percentage

**Acceptance Criteria:**
- Calculate gain/loss based on purchase price vs current price
- Sort stocks by percentage change (not absolute value)
- Show stock symbol, name, current price, and percentage change
- Click on any stock to navigate to detailed view
- Handle empty portfolio state gracefully

#### 3.2.2 Market Trends Section
**Features:**
- **Trending Stocks by Sector:** Display top 5 performing sectors
- Each sector shows top 3-5 trending stocks
- Sectors include: Technology, Finance, Healthcare/Pharma, Energy, Consumer Goods, Real Estate, Industrials, etc.

**Acceptance Criteria:**
- Fetch trending/top stocks from Finnhub API by sector
- Display sector name with expandable/collapsible stock list
- Show stock symbol, price, and daily change percentage
- "Add to Portfolio" button for each stock
- Refresh data on component mount and via manual refresh button

**Technical Considerations:**
- Cache API responses to minimize rate limit issues
- Implement loading skeletons while fetching data
- Handle API errors gracefully with retry option

---

### 3.3 Portfolio Page (My Stocks)
**Purpose:** Comprehensive view of all user's stock holdings

#### 3.3.1 Stock List View
**Features:**
- Display all stocks in user's portfolio
- Each stock shows: symbol, name, quantity, current price, purchase price, gain/loss
- Mini line chart showing recent price trend (last 7 days)

**Acceptance Criteria:**
- List all portfolio holdings with real-time prices
- Calculate and display individual stock performance
- Show total quantity and average purchase price for stocks bought multiple times
- Support sorting by: name, value, gain/loss percentage
- Search/filter functionality to find specific stocks

#### 3.3.2 Stock Detail View
**Features:**
- Detailed stock information when clicking on a portfolio item
- Interactive line chart showing historical performance
- Time range selector: 1 day, 1 week, 1 month, 3 months, 1 year
- Key statistics: open, high, low, volume, market cap

**Acceptance Criteria:**
- Display in modal or dedicated section
- Line chart with hover tooltips showing exact values
- Show purchase history for that stock
- Display total investment and current value for that stock

#### 3.3.3 Buy/Sell Functionality
**Features:**
- **Buy More:** Add more shares of an existing stock or new stock
- **Sell:** Remove shares from portfolio (partial or complete)

**Acceptance Criteria:**
- Buy: Enter quantity, confirm at current market price
- Sell: Select quantity to sell (cannot exceed owned quantity)
- Update portfolio state immediately after transaction
- Show confirmation dialog before completing transaction
- No virtual cash balance - users can freely add stocks

**Technical Considerations:**
- Store purchase records with timestamp and price for accurate gain/loss calculation
- When selling, use FIFO (First In, First Out) for calculating realized gains

---

### 3.4 Profile Page
**Purpose:** Allow users to personalize their profile

**Features:**
- Edit profile picture (upload or URL)
- Edit display name
- Edit professional title/bio
- View account summary statistics

**Acceptance Criteria:**
- Profile picture: Support image upload (converted to base64) or URL input
- Name: Text input with character limit (50 chars)
- Title: Text input for professional title (100 chars)
- Save changes with visual confirmation
- Changes persist in React Context (lost on page refresh unless localStorage is used)

**Technical Considerations:**
- Use FileReader API for base64 image conversion
- Validate image size (max 2MB recommended for base64)
- Store profile data in Context with optional localStorage backup

---

## 4. Technical Stack Recommendations

### 4.1 Frontend Framework
| Technology | Recommendation | Rationale |
|------------|---------------|-----------|
| **Build Tool** | Vite | Faster than Create React App, excellent HMR, modern defaults |
| **React Version** | React 18+ | Latest features, concurrent rendering support |
| **Routing** | React Router v6 | Industry standard, declarative routing |
| **State Management** | React Context + useReducer | Lightweight, no additional dependencies, sufficient for this scope |

### 4.2 UI & Styling
| Technology | Recommendation | Rationale |
|------------|---------------|-----------|
| **CSS Approach** | Tailwind CSS | Rapid development, utility-first, small bundle size |
| **Alternative** | CSS Modules | If preference for traditional CSS, scoped by default |
| **Icons** | Lucide React | Lightweight, modern icon set |

### 4.3 Data Visualization
| Technology | Recommendation | Rationale |
|------------|---------------|-----------|
| **Charts** | Recharts | React-native, simple API, great for line charts |
| **Alternative** | Chart.js with react-chartjs-2 | More chart types, but slightly heavier |

### 4.4 Stock Data API
| API | Recommendation | Details |
|-----|---------------|---------|
| **Primary** | Finnhub | Free tier: 60 calls/minute, real-time quotes, sector data, WebSocket support |
| **Fallback** | Alpha Vantage | Free tier: 25 calls/day (standard), good historical data |

**Finnhub API Endpoints Needed:**
- `/quote` - Real-time stock price
- `/stock/symbol` - List of available stocks
- `/stock/profile2` - Company information including sector
- `/stock/candle` - Historical price data for charts
- `/market-status` - Market open/close status

### 4.5 Development Tools
```
Dependencies:
- react: ^18.2.0
- react-dom: ^18.2.0
- react-router-dom: ^6.x
- recharts: ^2.x
- lucide-react: ^0.x
- axios: ^1.x (for API calls)

Dev Dependencies:
- vite: ^5.x
- @vitejs/plugin-react: ^4.x
- tailwindcss: ^3.x
- autoprefixer: ^10.x
- postcss: ^8.x
```

---

## 5. Conceptual Data Model

### 5.1 User Profile
```typescript
interface UserProfile {
  id: string;                    // Unique identifier (generated on "login")
  name: string;                  // Display name
  title: string;                 // Professional title
  profilePicture: string | null; // Base64 encoded image or URL
  createdAt: Date;               // Account creation timestamp
}
```

### 5.2 Stock Holding
```typescript
interface StockHolding {
  id: string;                    // Unique holding ID
  symbol: string;                // Stock ticker (e.g., "AAPL")
  companyName: string;           // Full company name
  sector: string;                // Industry sector
  quantity: number;              // Number of shares owned
  purchases: PurchaseRecord[];   // History of purchases
}

interface PurchaseRecord {
  id: string;                    // Unique purchase ID
  quantity: number;              // Shares bought in this transaction
  pricePerShare: number;         // Price at time of purchase
  timestamp: Date;               // When the purchase was made
}
```

### 5.3 Stock Quote (API Response)
```typescript
interface StockQuote {
  symbol: string;                // Stock ticker
  name: string;                  // Company name
  currentPrice: number;          // Current market price
  change: number;                // Price change (absolute)
  changePercent: number;         // Price change (percentage)
  high: number;                  // Day's high
  low: number;                   // Day's low
  open: number;                  // Opening price
  previousClose: number;         // Previous day's close
  volume: number;                // Trading volume
  sector: string;                // Industry sector
  lastUpdated: Date;             // Timestamp of quote
}
```

### 5.4 Historical Data Point
```typescript
interface HistoricalDataPoint {
  timestamp: Date;               // Data point timestamp
  open: number;                  // Opening price
  high: number;                  // Period high
  low: number;                   // Period low
  close: number;                 // Closing price
  volume: number;                // Trading volume
}
```

### 5.5 Application State
```typescript
interface AppState {
  auth: {
    isAuthenticated: boolean;
    user: UserProfile | null;
  };
  portfolio: {
    holdings: StockHolding[];
    totalValue: number;
    totalGainLoss: number;
    totalGainLossPercent: number;
  };
  cache: {
    quotes: Map<string, StockQuote>;
    lastFetched: Map<string, Date>;
  };
}
```

---

## 6. UI Design Principles

### 6.1 Design Philosophy
- **Clean & Minimal:** Focus on data readability, avoid visual clutter
- **Finance-Appropriate:** Professional color scheme, clear typography
- **Responsive:** Mobile-first design, works on all screen sizes
- **Accessible:** WCAG 2.1 AA compliance, keyboard navigable

### 6.2 Color Scheme
```css
/* Primary Colors */
--color-primary: #2563EB;        /* Blue - primary actions */
--color-primary-dark: #1D4ED8;   /* Darker blue - hover states */

/* Semantic Colors */
--color-success: #10B981;        /* Green - gains, positive */
--color-danger: #EF4444;         /* Red - losses, negative */
--color-warning: #F59E0B;        /* Yellow - warnings */

/* Neutral Colors */
--color-bg-primary: #FFFFFF;     /* Main background */
--color-bg-secondary: #F3F4F6;   /* Card backgrounds */
--color-text-primary: #111827;   /* Primary text */
--color-text-secondary: #6B7280; /* Secondary text */
--color-border: #E5E7EB;         /* Borders */
```

### 6.3 Typography
- **Headings:** Inter or SF Pro Display (system font fallback)
- **Body:** Inter or system-ui
- **Numbers/Data:** Tabular numerals for alignment in tables

### 6.4 Component Patterns
- **Cards:** Rounded corners (8px), subtle shadow, white background
- **Buttons:** Rounded (6px), clear hover/active states
- **Inputs:** Clear labels, validation feedback, consistent sizing
- **Charts:** Clean grid lines, tooltip on hover, responsive sizing

### 6.5 Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│  Header (Logo, Navigation, Profile)                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Main Content Area                                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Page-specific content                          │   │
│  │                                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Footer (optional - API attribution, links)             │
└─────────────────────────────────────────────────────────┘
```

---

## 7. Security Considerations

### 7.1 API Key Protection
- Store API keys in environment variables (`.env` file)
- Never commit API keys to version control
- Consider using a simple proxy if deploying publicly (to hide API key)

### 7.2 Data Handling
- No sensitive user data is stored (dummy auth)
- Profile data stored only in browser memory/localStorage
- No server-side data persistence

### 7.3 Input Validation
- Sanitize all user inputs (profile name, title)
- Validate stock symbols before API calls
- Limit file upload sizes for profile pictures

### 7.4 Best Practices
```javascript
// Environment variables
VITE_FINNHUB_API_KEY=your_api_key_here

// Access in code
const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
```

---

## 8. Development Phases / Milestones

### Phase 1: Foundation (Week 1)
**Goals:** Project setup and core infrastructure

| Task | Description | Acceptance Criteria |
|------|-------------|---------------------|
| Project Setup | Initialize Vite + React project | Project runs locally |
| Routing | Configure React Router | Navigation between pages works |
| Context Setup | Create Auth and Portfolio contexts | State management functional |
| API Service | Create Finnhub API service layer | Can fetch stock quotes |
| Auth Page | Build dummy login page | Can "login" with any credentials |

**Deliverables:**
- Running React application
- Basic navigation structure
- Working API integration
- Dummy authentication flow

### Phase 2: Home Page & Market Data (Week 2)
**Goals:** Build home dashboard with portfolio and market data

| Task | Description | Acceptance Criteria |
|------|-------------|---------------------|
| Home Layout | Create home page structure | Responsive layout |
| Portfolio Summary | Top gainers/losers cards | Display calculated gains/losses |
| Sector Trends | Trending stocks by sector | Shows top 5 sectors with stocks |
| Add Stock | Implement "buy" functionality | Can add stocks to portfolio |
| Data Caching | Cache API responses | Reduced API calls |

**Deliverables:**
- Functional home page
- Portfolio summary widgets
- Market trends by sector
- Basic buy functionality

### Phase 3: Portfolio Management (Week 3)
**Goals:** Complete portfolio page with charts and trading

| Task | Description | Acceptance Criteria |
|------|-------------|---------------------|
| Portfolio List | Display all holdings | Shows all stocks with stats |
| Line Charts | Integrate Recharts | Charts render with data |
| Stock Detail | Detailed stock view | Historical charts, stats |
| Buy/Sell Modal | Trading interface | Can buy more or sell stocks |
| Search | Stock search functionality | Can search and filter |

**Deliverables:**
- Full portfolio page
- Interactive charts
- Buy/sell functionality
- Search and filtering

### Phase 4: Profile & Polish (Week 4)
**Goals:** Profile page and final polish

| Task | Description | Acceptance Criteria |
|------|-------------|---------------------|
| Profile Page | Build profile editor | Can edit name, title, picture |
| Image Upload | Profile picture functionality | Upload and display works |
| Error Handling | Global error states | Graceful error handling |
| Loading States | Skeletons and spinners | Good loading UX |
| Responsive | Mobile optimization | Works on all screen sizes |
| Testing | Manual testing | All features work correctly |

**Deliverables:**
- Complete profile page
- Polished UI/UX
- Error handling throughout
- Responsive design

---

## 9. Potential Challenges and Solutions

### 9.1 API Rate Limiting
**Challenge:** Finnhub free tier has 60 calls/minute limit

**Solutions:**
- Implement client-side caching with TTL (Time To Live)
- Batch requests where possible
- Use polling intervals (e.g., update prices every 30 seconds)
- Show cached data with "last updated" timestamp
- Implement request queue with throttling

```typescript
// Example caching strategy
const CACHE_TTL = 30000; // 30 seconds

const getCachedQuote = (symbol: string) => {
  const cached = cache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
};
```

### 9.2 Real-Time Updates Without WebSocket
**Challenge:** Keeping prices "live" without WebSocket connection

**Solutions:**
- Use polling with setInterval (every 15-30 seconds)
- Visual indicator showing "live" status
- Manual refresh button for immediate update
- Only poll for visible stocks (Intersection Observer)

### 9.3 Chart Performance
**Challenge:** Large historical datasets may slow rendering

**Solutions:**
- Sample data points for longer time ranges
- Use virtualization for long lists
- Lazy load charts (only when visible)
- Limit historical data to reasonable ranges

### 9.4 Session Persistence
**Challenge:** Data lost on page refresh (no backend)

**Solutions:**
- Use localStorage for portfolio data
- Implement JSON serialization/deserialization
- Add "export/import" feature for portfolio backup
- Clear notice to users about data persistence limitations

```typescript
// Persist to localStorage
useEffect(() => {
  localStorage.setItem('portfolio', JSON.stringify(holdings));
}, [holdings]);

// Restore on mount
useEffect(() => {
  const saved = localStorage.getItem('portfolio');
  if (saved) {
    setHoldings(JSON.parse(saved));
  }
}, []);
```

### 9.5 Market Hours
**Challenge:** Stock prices don't update outside market hours

**Solutions:**
- Show market status indicator (open/closed)
- Display "as of [date/time]" for prices
- Use previous close data when market is closed
- Inform users that data is delayed outside market hours

---

## 10. Future Expansion Possibilities

### 10.1 Short-Term Enhancements
- **Watchlist:** Track stocks without "buying" them
- **Notifications:** Price alerts for specific stocks
- **News Integration:** Show relevant news for portfolio stocks
- **Dark Mode:** Toggle between light and dark themes

### 10.2 Medium-Term Features
- **Backend Integration:** Add Node.js/Express backend for:
  - User authentication (JWT)
  - Data persistence (MongoDB/PostgreSQL)
  - Multiple portfolios per user
- **Social Features:**
  - Share portfolio performance
  - Compare with friends
  - Leaderboards

### 10.3 Long-Term Vision
- **Advanced Charts:** Candlestick charts, technical indicators
- **Paper Trading:** Virtual cash balance, realistic trading simulation
- **Options/Crypto:** Expand beyond stocks
- **AI Insights:** Stock recommendations, sentiment analysis
- **Mobile App:** React Native version

---

## 11. File Structure

```
stock-tracker/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Loading.tsx
│   │   ├── charts/
│   │   │   ├── LineChart.tsx
│   │   │   └── MiniChart.tsx
│   │   ├── home/
│   │   │   ├── PortfolioSummary.tsx
│   │   │   ├── TopGainers.tsx
│   │   │   ├── TopLosers.tsx
│   │   │   └── SectorTrends.tsx
│   │   ├── portfolio/
│   │   │   ├── StockList.tsx
│   │   │   ├── StockCard.tsx
│   │   │   ├── StockDetail.tsx
│   │   │   └── TradeModal.tsx
│   │   ├── profile/
│   │   │   └── ProfileEditor.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       ├── Navigation.tsx
│   │       └── Footer.tsx
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── PortfolioContext.tsx
│   ├── hooks/
│   │   ├── useStockData.ts
│   │   └── useLocalStorage.ts
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── PortfolioPage.tsx
│   │   └── ProfilePage.tsx
│   ├── services/
│   │   ├── api.ts
│   │   └── stockService.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── calculations.ts
│   │   └── formatters.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 12. API Reference

### 12.1 Finnhub API Setup

**Registration:**
1. Sign up at [finnhub.io](https://finnhub.io/)
2. Get free API key from dashboard
3. Add to `.env` file

**Key Endpoints:**

```typescript
// Base URL
const BASE_URL = 'https://finnhub.io/api/v1';

// Get stock quote
GET /quote?symbol=AAPL&token={API_KEY}
Response: { c: 150.25, d: 2.5, dp: 1.69, h: 151, l: 149, o: 149.5, pc: 147.75 }

// Get company profile (includes sector)
GET /stock/profile2?symbol=AAPL&token={API_KEY}
Response: { name: "Apple Inc", finnhubIndustry: "Technology", ... }

// Get historical candles
GET /stock/candle?symbol=AAPL&resolution=D&from=1609459200&to=1640995200&token={API_KEY}
Response: { c: [...], h: [...], l: [...], o: [...], t: [...], v: [...] }

// Search symbols
GET /search?q=apple&token={API_KEY}
Response: { result: [{ symbol: "AAPL", description: "Apple Inc" }, ...] }
```

### 12.2 Environment Variables

```env
# .env.example
VITE_FINNHUB_API_KEY=your_finnhub_api_key_here
VITE_API_CACHE_TTL=30000
```

---

## 13. Acceptance Criteria Summary

### Must Have (MVP)
- [ ] Dummy authentication (any credentials accepted)
- [ ] Home page with portfolio summary (top gainers/losers)
- [ ] Market trends section with stocks grouped by top 5 sectors
- [ ] Portfolio page showing all holdings with line charts
- [ ] Ability to add (buy) stocks to portfolio
- [ ] Ability to remove (sell) stocks from portfolio
- [ ] Stock detail view with historical chart
- [ ] Profile page with editable name, title, and picture
- [ ] Real stock data from Finnhub API
- [ ] Responsive design (mobile + desktop)

### Should Have
- [ ] Portfolio metrics (total value, overall gain/loss)
- [ ] Stock search functionality
- [ ] Data caching to reduce API calls
- [ ] Loading states and error handling
- [ ] LocalStorage persistence for portfolio

### Nice to Have
- [ ] Time range selector for charts (1D, 1W, 1M, etc.)
- [ ] Sort/filter options for portfolio
- [ ] Market status indicator (open/closed)
- [ ] Refresh button for manual data update

---

## 14. Glossary

| Term | Definition |
|------|------------|
| **Ticker/Symbol** | Unique identifier for a stock (e.g., AAPL for Apple) |
| **Portfolio** | Collection of stocks owned by the user |
| **Gain/Loss** | Difference between current value and purchase price |
| **Sector** | Industry category (Technology, Finance, etc.) |
| **Quote** | Current price and trading information for a stock |
| **Candle** | Historical price data point (open, high, low, close) |
| **FIFO** | First In, First Out - method for calculating which shares are sold first |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-12 | PRD Assistant | Initial document |

---

*This PRD is ready for developer handoff. For questions or clarifications, please refer to the technical sections or consult with the product team.*
