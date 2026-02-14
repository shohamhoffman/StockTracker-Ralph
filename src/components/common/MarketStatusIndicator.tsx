import { useMarketStatus } from '../../hooks/useMarketStatus';
import { Loading } from '../common';

interface MarketStatusIndicatorProps {
  className?: string;
}

/**
 * Component that displays market open/closed status with visual indicator
 */
export function MarketStatusIndicator({ className = '' }: MarketStatusIndicatorProps) {
  const { status, loading, error } = useMarketStatus();

  if (loading && !status) {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <Loading size="sm" />
        <span className="ml-1 text-xs text-gray-500">Loading market status...</span>
      </div>
    );
  }

  if (error || !status) {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <span className="h-2 w-2 rounded-full bg-gray-400 mr-2" />
        <span className="text-xs text-gray-500">Market status unavailable</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center ${className}`}>
      <span
        className={`h-2 w-2 rounded-full mr-2 ${
          status.isOpen ? 'bg-success animate-pulse' : 'bg-gray-400'
        }`}
      />
      <span className="text-xs font-medium">
        {status.isOpen ? (
          <span className="text-success">Market Open</span>
        ) : (
          <span className="text-gray-500">
            Market Closed
            {status.holiday && (
              <span className="ml-1 text-gray-400">({status.holiday})</span>
            )}
          </span>
        )}
      </span>
    </div>
  );
}

export default MarketStatusIndicator;
