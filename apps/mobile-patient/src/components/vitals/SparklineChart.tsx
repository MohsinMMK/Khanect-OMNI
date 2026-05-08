import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polyline, Line } from 'react-native-svg';

interface SparklineChartProps {
  data: number[];
  width: number;
  height: number;
  color: string;
  strokeWidth?: number;
  fillArea?: boolean;
  fillColor?: string;
}

export function SparklineChart({
  data,
  width,
  height,
  color,
  strokeWidth = 2,
  fillArea = false,
  fillColor,
}: SparklineChartProps) {
  if (data.length < 2) {
    return (
      <View
        style={{ width, height }}
        className="items-center justify-center"
      >
        <Text className="font-inter text-body-sm text-text-muted">—</Text>
      </View>
    );
  }

  const padding = 4;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal || 1;

  const points = data.map((val, i) => {
    const x = padding + (i / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((val - minVal) / range) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = fillArea
    ? `${padding},${padding + chartHeight} ${points} ${padding + chartWidth},${padding + chartHeight}`
    : undefined;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        {/* Optional fill area */}
        {fillArea && areaPoints && (
          <Polyline
            points={areaPoints}
            fill={fillColor || `${color}20`}
            stroke="none"
          />
        )}
        {/* Data line */}
        <Polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* End point dot */}
        {data.length > 0 && (
          <Line
            x1={padding + chartWidth}
            y1={padding + chartHeight - ((data[data.length - 1] - minVal) / range) * chartHeight}
            x2={padding + chartWidth}
            y2={padding + chartHeight - ((data[data.length - 1] - minVal) / range) * chartHeight}
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}
      </Svg>
    </View>
  );
}
