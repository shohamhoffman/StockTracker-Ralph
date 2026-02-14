import { useMemo } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import type { HistoricalDataPoint } from '../../types';

interface SparklineChartProps {
  data: HistoricalDataPoint[];
  loading?: boolean;
  width?: number;
  height?: number;
}

interface SparklineDataPoint {
  close: number;
}

export function SparklineChart({
  data,
  loading = false,
  width = 80,
  height = 32,
}: SparklineChartProps) {
  // Transform data for Recharts
  const chartData = useMemo<SparklineDataPoint[]>(() => {
    return data.map((point) => ({
      close: point.close,
    }));
  }, [data]);

  // Calculate trend for coloring
  const trend = useMemo(() => {
    if (chartData.length < 2) return 'neutral';
    const firstPrice = chartData[0].close;
    const lastPrice = chartData[chartData.length - 1].close;
    return lastPrice >= firstPrice ? 'up' : 'down';
  }, [chartData]);

  const lineColor = trend === 'up' ? '#16a34a' : '#dc2626';

  if (loading) {
    return (
      <div
        className="animate-pulse bg-gray-200 rounded"
        style={{ width, height }}
      />
    );
  }

  if (!data || data.length < 2) {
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
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line
            type="monotone"
            dataKey="close"
            stroke={lineColor}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SparklineChart;
