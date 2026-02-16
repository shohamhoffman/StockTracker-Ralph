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

---

## PRD Agent Setup

This project's PRD was generated using a PRD agent with GitHub Copilot. To use the PRD agent yourself, you'll need to set up the following MCP servers:

### Required MCP Servers

- **Sequential Thinking** - [GitHub Repo](https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking)
- **Brave Search** - [GitHub Repo](https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search)
- **Tavily** - [GitHub Repo](https://github.com/tavily-ai/tavily-mcp)
- **File System** - [GitHub Repo](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)
- **Fetch** (optional but recommended)

For full instructions on setting up and using the PRD agent, see [prd-agent-raw.md](prd-agent-raw.md).

---

## How I Used Ralph Wiggum?

1. **Created the PRD Agent** - Set up the PRD agent with the required MCP servers (Sequential Thinking, Brave Search, Tavily, File System) as described above.

2. **Generated the PRD** - Used the PRD agent to generate `PRD.md` from my original prompt (see below).

3. **Created the plan converter** - Created `prd-to-plan.prompt.md` to convert the PRD into an actionable development plan (`plan.md`).

4. **Set up the activity tracker** - Created `activity.md` to track progress throughout the development process.

5. **Created the Ralph prompt** - Created `ralph-prompt.md` with instructions for Ralph Wiggum to follow the plan and update the activity log.

6. **Made Ralph executable** - Ran the following command:
   ```bash
   chmod +x ralph.sh
   ```

7. **Ran Ralph** - Executed Ralph with a maximum iteration count:
   ```bash
   ./ralph.sh 20
   ```
   (where `20` is the maximum number of iterations Ralph will run)

---

## Original PRD Prompt

The PRD for this application was generated from the following prompt:

> I would like to build a stock trading application where you can manage your stocks, see their graphs and see market trends.
> There should be a home page where you can see your top profit stocks, and also your top losing stocks.
> Once you click add stock, it's like you are buying a stock.
> Once you remove the stock, it is like you are selling the stock.
> In the home page i would also like to have top trending stocks in the market, divided by sectors (finance, tech, pharm...)
> there should also be - my profile page which should show all of my stocks, their live graphs, i can click them and investigate them and see how they are doing over time. and i want to also have there an option to by more of a stock or sell stocks.
> a my profile page should also exist. there you can edit your profile picture, name, title
> The app should be based on React.
> Make a dummy authentication page for now.
> no persistant storage nor databases.
> Everything should be lightweight.

After generating the PRD, the `prd-to-plan.prompt.md` was used to convert it into an actionable development plan.

---

## Activity Log (Before Ralph)

This is the initial state of the `activity.md` file before any automated development with Ralph:

```markdown
# Activity Log

## Current Status
**Last Updated:** Not Started
**Tasks Completed:** 0/X
**Current Task:** None

---

## Session Log

<!--
After completing each task, add an entry below in this format:

### YYYY-MM-DD HH:MM
**Completed:**
- [task description from plan.md]

**Changes Made:**
- [files created/modified]

**Status:**
- [what works now]

**Next:**
- [next task to work on]

**Blockers:**
- [any issues encountered, or "None"]

---
-->

### [Awaiting first session]
No work completed yet.
```
