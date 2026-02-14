import { useMemo } from 'react';
import type { HistoricalDataPoint } from '../../types';

interface MiniChartProps {
  data: HistoricalDataPoint[];
  loading?: boolean;
  width?: number;
  height?: number;
}

export function MiniChart({ data, loading = false, width = 80, height = 32 }: MiniChartProps) {
  const pathData = useMemo(() => {
    if (!data || data.length < 2) return null;

    const prices = data.map((d) => d.close);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const range = maxPrice - minPrice || 1;

    const points = prices.map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      const y = height - ((price - minPrice) / range) * height;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  }, [data, width, height]);

  const trend = useMemo(() => {
    if (!data || data.length < 2) return 'neutral';
    const firstPrice = data[0].close;
    const lastPrice = data[data.length - 1].close;
    return lastPrice >= firstPrice ? 'up' : 'down';
  }, [data]);

  if (loading) {
    return (
      <div
        className="animate-pulse bg-gray-200 rounded"
        style={{ width, height }}
      />
    );
  }

  if (!pathData) {
    return (
      <div
        className="flex items-center justify-center text-gray-400 text-xs"
        style={{ width, height }}
      >
        No data
      </div>
    );
  }

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path
        d={pathData}
        fill="none"
        stroke={trend === 'up' ? '#16a34a' : '#dc2626'}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default MiniChart;
