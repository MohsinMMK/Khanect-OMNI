"use client";

import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChevronDown } from "lucide-react";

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
      <div className="bg-black text-white text-xs py-1 px-2 rounded-lg font-bold shadow-xl">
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
    <div className="bg-transparent space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-foreground">Heart rate data</h3>
        <button className="bg-black text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
          This week <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      <div className="h-[180px] w-full relative">
        {/* Static Annotation for Demo - "89 bpm" at peak */}
        <div className="absolute top-[20%] left-[55%] -translate-x-1/2 bg-transparent text-sm font-bold text-foreground z-10 flex flex-col items-center">
             <span>89 bpm</span>
             <div className="w-px h-8 border-l border-dashed border-gray-400"></div>
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis 
               dataKey="time" 
               axisLine={false} 
               tickLine={false} 
               tick={{ fontSize: 10, fill: '#888' }} 
               dy={10}
               interval="preserveStartEnd"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ccc', strokeDasharray: '4 4' }} />
            <Line 
               type="monotone" 
               dataKey="bpm" 
               stroke="#000" 
               strokeWidth={2} 
               dot={false}
               activeDot={{ r: 6, fill: '#000', strokeWidth: 2, stroke: '#fff' }}
            />
            {/* Pink overlay line or secondary line? Design has black line curve? Wait image shows black line? 
                Let me check image again. 
                Heart rate data: Line is BLACK. 
                Wait, Step 4 said "Refine line chart styling (pink line)".
                Looking at image: "Heart rate data" chart line is indeed BLACK. 
                Wait, "Medical History" icon bg was pink/blue.
                "Weight" bars are Pink.
                "Heart rate" line is Black.
                The fill under the line? No fill.
                I will use Black line. 
            */}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-8 border-t border-transparent pt-2">
         <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">{avgBpm} bpm</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">AVERAGE</span>
         </div>
         <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">{minBpm} bpm</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">MINIMUM</span>
         </div>
         <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">{maxBpm} bpm</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">MAXIMUM</span>
         </div>
      </div>
    </div>
  );
}
