
import { Activity, Clock } from "@/components/icons/phosphor";

interface Diagnosis {
  title: string;
  date: string;
  status: string;
}

interface DiagnosisHistoryProps {
  history?: Diagnosis[];
}

export function DiagnosisHistory({ 
  history = [
    { title: "Hypertension", date: "Jan 2024", status: "Active" },
    { title: "Type 2 Diabetes", date: "Nov 2023", status: "Managed" }
  ] 
}: DiagnosisHistoryProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-orange-50 p-1.5 rounded-full text-orange-500">
          <Activity className="w-4 h-4" />
        </div>
        <h3 className="font-semibold text-gray-900">Diagnosis History</h3>
      </div>

      <div className="relative pl-4 border-l-2 border-gray-100 space-y-6">
        {history.map((item, index) => (
          <div key={index} className="relative">
            {/* Dot on time line */}
            <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-cream border-2 border-orange-300" />
            
            <h4 className="font-medium text-gray-900 text-sm">{item.title}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {item.date}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                item.status === 'Active' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
              }`}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
