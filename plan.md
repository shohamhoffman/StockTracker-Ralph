# Project Plan

## Overview
StockTracker is a lightweight React-based web application that allows users to manage a virtual stock portfolio, track real-time market trends via the Finnhub API, and visualize stock performance through interactive line charts. The app features dummy authentication, portfolio management with buy/sell functionality, market trends by sector, and profile customization—all without a backend.

**Reference:** `PRD.md`

---

## Task List

```json
[
  {
    "category": "setup",
    "description": "Initialize Vite + React project with TypeScript and core dependencies",
    "steps": [
      "Create new Vite project with React and TypeScript template",
      "Install routing dependency: react-router-dom@6",
      "Install UI dependencies: tailwindcss, autoprefixer, postcss, lucide-react",
      "Install data fetching dependency: axios",
      "Install charting library: recharts",
      "Configure Tailwind CSS with tailwind.config.js and postcss.config.js",
      "Update index.css with Tailwind directives and CSS variables for color scheme",
      "Verify dev server runs successfully with npm run dev"
    ],
    "passes": true
  },
  {
    "category": "setup",
    "description": "Set up project folder structure and TypeScript types",
    "steps": [
      "Create folder structure: components/, context/, hooks/, pages/, services/, types/, utils/",
      "Create component subfolders: common/, charts/, home/, portfolio/, profile/, layout/",
      "Create types/index.ts with TypeScript interfaces (UserProfile, StockHolding, PurchaseRecord, StockQuote, HistoricalDataPoint, AppState)",
      "Create .env.example file with VITE_FINNHUB_API_KEY placeholder",
      "Create .env file with actual Finnhub API key",
      "Add .env to .gitignore"
    ],
    "passes": true
  },
  {
    "category": "setup",
    "description": "Set up React Router and basic app layout",
    "steps": [
      "Configure BrowserRouter in main.tsx",
      "Create App.tsx with route definitions for /auth, /home, /portfolio, /profile",
      "Create Header component with logo, navigation links, and profile avatar",
      "Create Navigation component with links to Home, Portfolio, Profile",
      "Create basic Footer component with API attribution",
      "Implement protected route wrapper to redirect unauthenticated users to /auth"
    ],
    "passes": true
  },
  {
    "category": "setup",
    "description": "Set up state management with React Context",
    "steps": [
      "Create AuthContext with isAuthenticated, user, login, and logout functions",
      "Create PortfolioContext with holdings, addStock, removeStock, and portfolio calculations",
      "Implement useReducer for complex portfolio state management",
      "Create useLocalStorage hook for persisting data across refreshes",
      "Wrap App with AuthProvider and PortfolioProvider",
      "Test context state updates work correctly"
    ],
    "passes": true
  },
  {
    "category": "integration",
    "description": "Create Finnhub API service layer with caching",
    "steps": [
      "Create services/api.ts with axios instance and API key configuration",
      "Create services/stockService.ts with functions: getQuote, getCompanyProfile, getHistoricalCandles, searchSymbols",
      "Implement client-side cache with Map and TTL (30 seconds)",
      "Add getCachedQuote helper to check cache before API calls",
      "Create batch quote fetching function to minimize API calls",
      "Implement error handling with retry logic for 429 rate limit errors",
      "Add request throttling to stay within 60 calls/minute limit"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Implement Authentication page with dummy login",
    "steps": [
      "Create AuthPage.tsx component in pages/",
      "Build login form with username and password input fields",
      "Add form validation: both fields must be non-empty",
      "Display validation error messages below inputs",
      "On successful validation, call login() from AuthContext",
      "Generate unique user ID on login and store in context",
      "Redirect to /home after successful login",
      "Style form with Tailwind CSS using card pattern"
    ],
    "passes": true
  },
  {
    "category": "ui",
    "description": "Create reusable common UI components",
    "steps": [
      "Create Button component with variants: primary, secondary, danger",
      "Create Card component with rounded corners and shadow",
      "Create Input component with label, validation state, and error message",
      "Create Modal component with overlay, close button, and content slot",
      "Create Loading component with spinner and skeleton variants",
      "Apply consistent styling using Tailwind CSS color scheme from PRD"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Build Home page layout and Portfolio Summary section",
    "steps": [
      "Create HomePage.tsx with two-column responsive layout",
      "Create PortfolioSummary component showing total value and overall gain/loss",
      "Create TopGainers component displaying top 5 stocks with highest % gain",
      "Create TopLosers component displaying top 5 stocks with highest % loss",
      "Implement gain/loss calculation: (currentPrice - avgPurchasePrice) / avgPurchasePrice",
      "Make each stock item clickable to navigate to portfolio detail",
      "Handle empty portfolio state with helpful message",
      "Add quick stats card with total portfolio value"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Build Market Trends section with sector-based stock display",
    "steps": [
      "Create SectorTrends component in components/home/",
      "Fetch trending stocks from Finnhub API grouped by sector",
      "Display top 5 performing sectors as expandable/collapsible cards",
      "Show top 3-5 stocks per sector with symbol, price, daily change %",
      "Add 'Add to Portfolio' button for each stock in trends",
      "Implement manual refresh button to refetch market data",
      "Add loading skeletons while fetching sector data",
      "Handle API errors gracefully with retry option"
    ],
    "passes": true
  },
  {
    "category": "integration",
    "description": "Implement stock data hooks and real-time updates",
    "steps": [
      "Create useStockData hook for fetching and caching stock quotes",
      "Implement polling with setInterval (30 second refresh)",
      "Add 'last updated' timestamp display",
      "Create market status indicator (open/closed) using Finnhub market-status endpoint",
      "Only poll for visible stocks using Intersection Observer pattern",
      "Clean up intervals on component unmount"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Build Portfolio page with stock list view",
    "steps": [
      "Create PortfolioPage.tsx with responsive layout",
      "Create StockList component displaying all holdings",
      "Create StockCard component for each holding showing: symbol, name, quantity, current price, purchase price, gain/loss",
      "Add MiniChart component showing 7-day price trend for each stock",
      "Calculate and display total quantity and average purchase price for multi-purchase stocks",
      "Implement sorting: by name, value, gain/loss percentage",
      "Add search/filter functionality to find specific stocks",
      "Handle empty portfolio state"
    ],
    "passes": true
  },
  {
    "category": "ui",
    "description": "Create chart components with Recharts",
    "steps": [
      "Create LineChart component for historical stock performance",
      "Add hover tooltips showing exact price values at each point",
      "Create MiniChart component for compact 7-day sparklines",
      "Implement responsive sizing for charts",
      "Add time range selector: 1 day, 1 week, 1 month, 3 months, 1 year",
      "Style charts with success/danger colors for positive/negative trends",
      "Add loading state while fetching historical data"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Build Stock Detail view with historical charts",
    "steps": [
      "Create StockDetail component (modal or dedicated section)",
      "Display detailed stock info: open, high, low, volume, market cap",
      "Integrate LineChart with historical data from Finnhub candles API",
      "Implement time range selector to switch between 1D, 1W, 1M, 3M, 1Y",
      "Show purchase history for that stock",
      "Calculate and display total investment vs current value",
      "Add close button to return to portfolio list"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Implement Buy/Sell functionality with TradeModal",
    "steps": [
      "Create TradeModal component for buy/sell transactions",
      "Implement Buy flow: enter quantity, show current market price, confirm button",
      "Implement Sell flow: select quantity (cannot exceed owned), confirm button",
      "Add confirmation dialog before completing transaction",
      "Store purchase records with timestamp and price for FIFO calculation",
      "Update PortfolioContext immediately after transaction",
      "Implement FIFO (First In, First Out) for selling shares",
      "Add stock search to buy new stocks not in portfolio"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Build Profile page with user customization",
    "steps": [
      "Create ProfilePage.tsx component",
      "Create ProfileEditor component with editable fields",
      "Implement display name input with 50 character limit",
      "Implement professional title input with 100 character limit",
      "Add profile picture option: URL input or file upload",
      "Use FileReader API to convert uploaded images to base64",
      "Validate image size (max 2MB for base64)",
      "Add save button with visual confirmation on success",
      "Display account summary statistics (total trades, portfolio value, etc.)"
    ],
    "passes": true
  },
  {
    "category": "ui",
    "description": "Implement loading states and error handling throughout app",
    "steps": [
      "Add loading skeletons to PortfolioSummary while fetching",
      "Add loading skeletons to SectorTrends while fetching",
      "Add loading spinner to stock detail view",
      "Create global error boundary component",
      "Display user-friendly error messages for API failures",
      "Add retry buttons for failed API requests",
      "Show 'last updated' timestamp on cached data",
      "Handle offline state gracefully"
    ],
    "passes": true
  },
  {
    "category": "ui",
    "description": "Implement responsive design for mobile and desktop",
    "steps": [
      "Make Header responsive with mobile hamburger menu",
      "Adjust Home page layout: stack columns on mobile",
      "Make Portfolio cards responsive: single column on mobile",
      "Ensure charts resize properly on different screens",
      "Make TradeModal full-screen on mobile",
      "Test on common breakpoints: 320px, 768px, 1024px, 1280px",
      "Ensure all touch targets are at least 44px for mobile"
    ],
    "passes": true
  },
  {
    "category": "feature",
    "description": "Implement localStorage persistence for portfolio data",
    "steps": [
      "Persist portfolio holdings to localStorage on every change",
      "Restore portfolio from localStorage on app mount",
      "Persist user profile to localStorage",
      "Persist authentication state to localStorage for refresh persistence",
      "Add JSON serialization/deserialization for Date objects",
      "Handle localStorage quota exceeded errors",
      "Add clear data option in profile settings"
    ],
    "passes": true
  },
  {
    "category": "testing",
    "description": "Manual testing and bug fixes",
    "steps": [
      "Test authentication flow: login, logout, protected routes",
      "Test portfolio operations: add stock, remove stock, view detail",
      "Test market trends: loading, display, add to portfolio",
      "Test charts: historical data loading, time range switching",
      "Test profile: edit name, title, picture upload and URL",
      "Test responsive design on mobile and desktop",
      "Test API error handling and retry functionality",
      "Test localStorage persistence across page refreshes",
      "Fix any identified bugs or UI issues"
    ],
    "passes": true
  },
  {
    "category": "documentation",
    "description": "Add README and code documentation",
    "steps": [
      "Create README.md with project overview and setup instructions",
      "Document environment variables needed (VITE_FINNHUB_API_KEY)",
      "Add instructions for getting a Finnhub API key",
      "Document available npm scripts",
      "Add JSDoc comments to utility functions",
      "Add comments explaining complex calculations (gain/loss, FIFO)",
      "Document known limitations (no backend, localStorage only)"
    ],
    "passes": true
  }
]
```

---

## Development Phases

### Phase 1: Foundation (Tasks 1-5)
Project initialization, routing, state management, and API integration.

### Phase 2: Core Features (Tasks 6-10)
Authentication, home page with portfolio summary and market trends.

### Phase 3: Portfolio Management (Tasks 11-14)
Portfolio list, charts, stock details, and buy/sell functionality.

### Phase 4: Polish & Completion (Tasks 15-20)
Profile page, UI polish, responsive design, persistence, testing, and documentation.
