
import { FlaskConical, Droplets, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ResultItem {
  id: string;
  name: string;
  value: string;
  unit: string;
  status: "Normal" | "High" | "Low";
  date: string;
  icon: "blood" | "flask" | "activity";
  color: string;
}

interface LabResultsProps {
  results?: ResultItem[];
}

const defaultResults: ResultItem[] = [
  { 
    id: "1", 
    name: "RBC Count", 
    value: "4.85", 
    unit: "million cells/mcL", 
    status: "Normal", 
    date: "Today, 09:30 AM", 
    icon: "blood",
    color: "bg-accent-pink"
  },
  { 
    id: "2", 
    name: "Glucose Fasting", 
    value: "145", 
    unit: "mg/dL", 
    status: "High", 
    date: "Today, 09:45 AM", 
    icon: "flask",
    color: "bg-accent-green"
  }
];

export function LabResults({ results = defaultResults }: LabResultsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground mb-2">Lab Results</h3>
      
      {results.map((result) => (
        <div key={result.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`h-12 w-12 rounded-xl ${result.color}/20 flex items-center justify-center text-${result.color.replace('bg-', '')}`}>
              {result.icon === 'blood' && <Droplets className="h-6 w-6 text-accent-pink" />}
              {result.icon === 'flask' && <FlaskConical className="h-6 w-6 text-accent-green" />}
              {result.icon === 'activity' && <Activity className="h-6 w-6" />}
            </div>
            
            <div>
              <p className="font-semibold text-foreground">{result.name}</p>
              <p className="text-xs text-muted-foreground">{result.date}</p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="font-bold text-lg text-foreground">
              {result.value} <span className="text-xs font-normal text-muted-foreground">{result.unit}</span>
            </p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              result.status === 'Normal' ? 'bg-accent-sage/20 text-accent-sage' : 
              result.status === 'High' ? 'bg-accent-pink/20 text-accent-pink' : 'bg-accent-yellow/20 text-accent-yellow'
            }`}>
              {result.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
