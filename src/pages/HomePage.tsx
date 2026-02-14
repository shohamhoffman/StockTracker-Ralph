import { useNavigate } from 'react-router-dom';
import { PortfolioSummary, TopGainers, TopLosers, SectorTrends, ChartDemo } from '../components/home';
import { MarketStatusIndicator } from '../components/common';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <MarketStatusIndicator />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Portfolio Summary */}
        <div className="space-y-6">
          <PortfolioSummary onNavigateToPortfolio={() => navigate('/portfolio')} />
          
          {/* Top Gainers */}
          <TopGainers />
          
          {/* Top Losers */}
          <TopLosers />
        </div>

        {/* Right Column - Market Trends */}
        <div className="space-y-6">
          <ChartDemo symbol="AAPL" companyName="Apple Inc." />
          <SectorTrends />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
