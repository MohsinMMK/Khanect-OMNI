import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polyline, Line } from 'react-native-svg';
import { format } from 'date-fns';
import type { Vital } from '../../lib/api/patient-self';

interface BpChartProps {
  vitals: Vital[];
  width?: number;
  height?: number;
}

const SYSTOLIC_COLOR = '#ef4444';
const DIASTOLIC_COLOR = '#3b82f6';
const PADDING = 4;

export function BpChart({ vitals, width = 320, height = 160 }: BpChartProps) {
  const bpData = vitals
    .filter((v) => v.systolic_bp != null && v.diastolic_bp != null)
    .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime());

  if (bpData.length < 2) {
    return (
      <View style={{ width, height }} className="items-center justify-center rounded-xl bg-surface-muted">
        <Text className="font-inter text-body-sm text-text-muted">Not enough BP data</Text>
      </View>
    );
  }

  const chartWidth = width - PADDING * 2;
  const chartHeight = height - PADDING * 2;

  const sysValues = bpData.map((v) => v.systolic_bp!);
  const diaValues = bpData.map((v) => v.diastolic_bp!);

  const allValues = [...sysValues, ...diaValues];
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const range = maxVal - minVal || 1;

  const normalizeY = (val: number) =>
    PADDING + chartHeight - ((val - minVal) / range) * chartHeight;

  const sysPoints = sysValues
    .map((val, i) => {
      const x = PADDING + (i / (bpData.length - 1)) * chartWidth;
      const y = normalizeY(val);
      return `${x},${y}`;
    })
    .join(' ');

  const diaPoints = diaValues
    .map((val, i) => {
      const x = PADDING + (i / (bpData.length - 1)) * chartWidth;
      const y = normalizeY(val);
      return `${x},${y}`;
    })
    .join(' ');

  const lastSysY = normalizeY(sysValues[sysValues.length - 1]);
  const lastDiaY = normalizeY(diaValues[diaValues.length - 1]);
  const lastX = PADDING + chartWidth;

  const firstDate = format(new Date(bpData[0].recorded_at), 'MMM d');
  const lastDate = format(new Date(bpData[bpData.length - 1].recorded_at), 'MMM d');

  return (
    <View>
      <View style={{ width, height }} className="rounded-xl bg-surface-muted">
        <Svg width={width} height={height}>
          {/* Systolic line */}
          <Polyline
            points={sysPoints}
            fill="none"
            stroke={SYSTOLIC_COLOR}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Diastolic line */}
          <Polyline
            points={diaPoints}
            fill="none"
            stroke={DIASTOLIC_COLOR}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* End dots */}
          <Line
            x1={lastX}
            y1={lastSysY}
            x2={lastX}
            y2={lastSysY}
            stroke={SYSTOLIC_COLOR}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <Line
            x1={lastX}
            y1={lastDiaY}
            x2={lastX}
            y2={lastDiaY}
            stroke={DIASTOLIC_COLOR}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </Svg>
      </View>

      {/* Date labels */}
      <View className="mt-1 flex-row justify-between px-1">
        <Text className="font-inter text-body-xs text-text-muted">{firstDate}</Text>
        <Text className="font-inter text-body-xs text-text-muted">{lastDate}</Text>
      </View>

      {/* Legend */}
      <View className="mt-2 flex-row items-center justify-center gap-4">
        <View className="flex-row items-center gap-1.5">
          <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SYSTOLIC_COLOR }} />
          <Text className="font-inter text-body-xs text-text-muted">Systolic</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: DIASTOLIC_COLOR }} />
          <Text className="font-inter text-body-xs text-text-muted">Diastolic</Text>
        </View>
      </View>
    </View>
  );
}
