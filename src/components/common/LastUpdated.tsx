import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface LastUpdatedProps {
  timestamp: Date | null;
  className?: string;
}

/**
 * Component that displays 'last updated' timestamp with relative time
 */
export function LastUpdated({ timestamp, className = '' }: LastUpdatedProps) {
  const [relativeTime, setRelativeTime] = useState<string>('');

  useEffect(() => {
    if (!timestamp) {
      setRelativeTime('');
      return;
    }

    const updateRelativeTime = () => {
      const now = new Date();
      const diffMs = now.getTime() - timestamp.getTime();
      const diffSec = Math.floor(diffMs / 1000);

      if (diffSec < 5) {
        setRelativeTime('just now');
      } else if (diffSec < 60) {
        setRelativeTime(`${diffSec}s ago`);
      } else if (diffSec < 3600) {
        const mins = Math.floor(diffSec / 60);
        setRelativeTime(`${mins}m ago`);
      } else {
        const hours = Math.floor(diffSec / 3600);
        setRelativeTime(`${hours}h ago`);
      }
    };

    updateRelativeTime();
    const interval = window.setInterval(updateRelativeTime, 10000); // Update every 10 seconds

    return () => window.clearInterval(interval);
  }, [timestamp]);

  if (!timestamp) return null;

  return (
    <span className={`inline-flex items-center text-xs text-gray-500 ${className}`}>
      <Clock className="h-3 w-3 mr-1" />
      Updated {relativeTime}
    </span>
  );
}

export default LastUpdated;
