"use client";

import { LineChart, Line, XAxis, Tooltip } from 'recharts';
import { ChevronDown } from "@/components/icons/phosphor";
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container';

interface HeartRateData {
  time: string;
  bpm: number;
}

interface HeartRateChartProps {
  data?: HeartRateData[];
}

const defaultData: HeartRateData[] = [
  { time: '10:00', bpm: 72 },
  { time: '10:30', bpm: 75 },
  { time: '11:00', bpm: 78 },
  { time: '11:30', bpm: 74 },
  { time: '12:00', bpm: 76 },
  { time: '12:30', bpm: 80 },
  { time: '13:00', bpm: 72 },
];

interface HeartRateTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number | string }>;
}

const CustomTooltip = ({ active, payload }: HeartRateTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs py-1.5 px-3 rounded-xl font-bold shadow-2xl">
        {`${payload[0].value} bpm`}
      </div>
    );
  }
  return null;
};

export function HeartRateChart({ data = defaultData }: HeartRateChartProps) {
  const minBpm = Math.min(...data.map(d => d.bpm));
  const maxBpm = Math.max(...data.map(d => d.bpm));
  const avgBpm = Math.round(data.reduce((a, b) => a + b.bpm, 0) / data.length);

  return (
    <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[28px] p-6 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">Heart rate data</h3>
        <button className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4 py-2 rounded-full flex items-center gap-2 font-semibold shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all transform hover:scale-105">
          This week <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      <div className="h-[200px] w-full relative">
        {/* Static Annotation for Demo - "89 bpm" at peak */}
        <div className="absolute top-[10%] left-[55%] -translate-x-1/2 bg-transparent text-sm font-bold text-zinc-900 dark:text-zinc-100 z-10 flex flex-col items-center drop-shadow-md">
             <span className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-zinc-200/50 dark:border-zinc-700/50">89 bpm</span>
             <div className="w-px h-10 border-l-2 border-dashed border-blue-400/50 mt-1"></div>
        </div>

        <ResponsiveChartContainer>
          <LineChart data={data} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
           <XAxis 
               dataKey="time" 
               axisLine={false} 
               tickLine={false} 
               tick={{ fontSize: 11, fill: 'var(--chart-axis)', fontWeight: 600 }} 
               dy={15}
               interval="preserveStartEnd"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--chart-highlight)', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.5 }} />
            <Line 
               type="monotone" 
               dataKey="bpm" 
               stroke="var(--chart-highlight)" 
               strokeWidth={4} 
               dot={false}
               activeDot={{ r: 8, fill: 'var(--chart-highlight)', strokeWidth: 4, stroke: 'var(--background)' }}
               style={{ filter: 'drop-shadow(0px 10px 8px rgba(59, 130, 246, 0.2))' }}
            />
          </LineChart>
        </ResponsiveChartContainer>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-zinc-200 dark:border-zinc-800 pt-6">
         <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl p-3">
            <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{avgBpm} <span className="text-sm text-zinc-500 font-semibold">bpm</span></span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-bold mt-1">AVERAGE</span>
         </div>
         <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl p-3">
            <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{minBpm} <span className="text-sm text-zinc-500 font-semibold">bpm</span></span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-bold mt-1">MINIMUM</span>
         </div>
         <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl p-3">
            <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{maxBpm} <span className="text-sm text-zinc-500 font-semibold">bpm</span></span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-bold mt-1">MAXIMUM</span>
         </div>
      </div>
    </div>
  );
}
