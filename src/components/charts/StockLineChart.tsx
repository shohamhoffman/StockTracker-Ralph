import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { HistoricalDataPoint, TimeRange } from '../../types';

interface StockLineChartProps {
  data: HistoricalDataPoint[];
  loading?: boolean;
  height?: number;
  timeRange?: TimeRange;
  showAxis?: boolean;
  showTooltip?: boolean;
  referencePrice?: number;
}

interface ChartDataPoint {
  timestamp: number;
  date: string;
  close: number;
  high: number;
  low: number;
  open: number;
  volume: number;
}

// Format date label based on time range
function formatDateLabel(timestamp: number, timeRange: TimeRange): string {
  const date = new Date(timestamp);
  
  switch (timeRange) {
    case '1D':
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    case '1W':
      return date.toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric' });
    case '1M':
    case '3M':
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    case '1Y':
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    default:
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

// Custom tooltip component
interface TooltipPayloadItem {
  value: number;
  payload: ChartDataPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  timeRange: TimeRange;
}

function CustomTooltip({ active, payload, timeRange }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const date = new Date(data.timestamp);

  const formatOptions: Intl.DateTimeFormatOptions =
    timeRange === '1D'
      ? { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="text-gray-500 mb-2">
        {date.toLocaleDateString('en-US', formatOptions)}
      </p>
      <div className="space-y-1">
        <p className="flex justify-between gap-4">
          <span className="text-gray-600">Close:</span>
          <span className="font-medium">${data.close.toFixed(2)}</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-gray-600">Open:</span>
          <span>${data.open.toFixed(2)}</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-gray-600">High:</span>
          <span className="text-green-600">${data.high.toFixed(2)}</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-gray-600">Low:</span>
          <span className="text-red-600">${data.low.toFixed(2)}</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-gray-600">Volume:</span>
          <span>{data.volume.toLocaleString()}</span>
        </p>
      </div>
    </div>
  );
}

export function StockLineChart({
  data,
  loading = false,
  height = 300,
  timeRange = '1M',
  showAxis = true,
  showTooltip = true,
  referencePrice,
}: StockLineChartProps) {
  // Transform data for Recharts
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return data.map((point) => ({
      timestamp: point.timestamp.getTime(),
      date: formatDateLabel(point.timestamp.getTime(), timeRange),
      close: point.close,
      high: point.high,
      low: point.low,
      open: point.open,
      volume: point.volume,
    }));
  }, [data, timeRange]);

  // Calculate trend for coloring
  const trend = useMemo(() => {
    if (chartData.length < 2) return 'neutral';
    const firstPrice = chartData[0].close;
    const lastPrice = chartData[chartData.length - 1].close;
    return lastPrice >= firstPrice ? 'up' : 'down';
  }, [chartData]);

  // Calculate Y-axis domain with padding
  const yDomain = useMemo<[number, number]>(() => {
    if (chartData.length === 0) return [0, 100];
    const prices = chartData.flatMap((d) => [d.high, d.low]);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.1 || 1;
    return [Math.floor(min - padding), Math.ceil(max + padding)];
  }, [chartData]);

  const lineColor = trend === 'up' ? '#16a34a' : '#dc2626';

  if (loading) {
    return (
      <div
        className="animate-pulse bg-gray-100 rounded-lg flex items-center justify-center"
        style={{ height }}
      >
        <div className="text-gray-400">Loading chart...</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        className="bg-gray-50 rounded-lg flex items-center justify-center text-gray-500"
        style={{ height }}
      >
        No historical data available
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 10, right: 10, left: showAxis ? 40 : 0, bottom: 0 }}
        >
          {showAxis && (
            <>
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
                tickMargin={10}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={yDomain}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
                tickFormatter={(value: number) => `$${value.toFixed(0)}`}
                width={50}
              />
            </>
          )}
          
          {showTooltip && (
            <Tooltip
              content={<CustomTooltip timeRange={timeRange} />}
              cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
            />
          )}
          
          {referencePrice && (
            <ReferenceLine
              y={referencePrice}
              stroke="#9ca3af"
              strokeDasharray="4 4"
              label={{
                value: `Avg: $${referencePrice.toFixed(2)}`,
                position: 'right',
                fill: '#9ca3af',
                fontSize: 11,
              }}
            />
          )}
          
          <Line
            type="monotone"
            dataKey="close"
            stroke={lineColor}
            strokeWidth={2}
            dot={false}
            activeDot={{
              r: 4,
              fill: lineColor,
              stroke: '#fff',
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StockLineChart;
