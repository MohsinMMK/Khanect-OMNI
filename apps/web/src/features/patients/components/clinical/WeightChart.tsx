"use client";

import { BarChart, Bar, Cell, XAxis } from 'recharts';
import { ChevronDown } from "@/components/icons/phosphor";
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container';

interface WeightData {
  month: string;
  weight: number; // kg
}

interface WeightChartProps {
  data?: WeightData[];
}

const defaultData: WeightData[] = [
  { month: '12/12/2023', weight: 58 },
  { month: '01/01/2024', weight: 65 },
  { month: '02/01/2024', weight: 60 },
  { month: '03/01/2024', weight: 90 },
  { month: '12/12/2024', weight: 62 },
];

export function WeightChart({ data = defaultData }: WeightChartProps) {
  const minWeight = Math.min(...data.map(d => d.weight));
  const maxWeight = Math.max(...data.map(d => d.weight));

  return (
    <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[28px] p-6 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">Weight</h3>
        <button className="bg-pink-500 hover:bg-pink-400 text-white text-xs px-4 py-2 rounded-full flex items-center gap-2 font-semibold shadow-[0_0_15px_rgba(236,72,153,0.4)] transition-all transform hover:scale-105">
          Year <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      <div className="h-[200px] w-full">
        <ResponsiveChartContainer>
          <BarChart data={data} barSize={28} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <XAxis 
               dataKey="month" 
               axisLine={false} 
               tickLine={false} 
               tick={{ fontSize: 11, fill: 'var(--chart-axis)', fontWeight: 600 }} 
               tickFormatter={(value, index) => index === 0 || index === data.length - 1 ? value : ''} 
               dy={15}
            />
            <Bar dataKey="weight" radius={[8, 8, 8, 8]}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={index === 3 ? 'var(--chart-highlight)' : 'var(--chart-series-3)'} 
                  className={index === 3 ? 'drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]' : ''}
                  style={index !== 3 ? { filter: 'opacity(0.4) grayscale(0.5)' } : {}}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveChartContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-zinc-200 dark:border-zinc-800 pt-6">
         <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl p-3">
            <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{minWeight} <span className="text-sm text-zinc-500 font-semibold">kg</span></span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-bold mt-1">MINIMUM</span>
         </div>
         <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl p-3">
            <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{maxWeight} <span className="text-sm text-zinc-500 font-semibold">kg</span></span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-bold mt-1">MAXIMUM</span>
         </div>
      </div>
    </div>
  );
}


