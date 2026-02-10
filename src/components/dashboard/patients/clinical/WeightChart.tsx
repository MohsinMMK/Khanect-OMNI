"use client";

import { BarChart, Bar, Cell, ResponsiveContainer, XAxis } from 'recharts';
import { ChevronDown } from "lucide-react";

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
  const maxIndex = data.findIndex(d => d.weight === maxWeight);

  return (
    <div className="bg-transparent space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-foreground">Weight</h3>
        <button className="bg-black text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
          Year <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={24}>
            <XAxis 
               dataKey="month" 
               axisLine={false} 
               tickLine={false} 
               tick={{ fontSize: 10, fill: '#888' }} 
               tickFormatter={(value, index) => index === 0 || index === data.length - 1 ? value : ''} 
               dy={10}
            />
            <Bar dataKey="weight" radius={[6, 6, 6, 6]}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={index === 3 ? '#000000' : '#8EABC8'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-8 border-t border-transparent pt-2">
         <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">{minWeight} kg</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">MINIMUM</span>
         </div>
         <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">{maxWeight} kg</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">MAXIMUM</span>
         </div>
      </div>
    </div>
  );
}
