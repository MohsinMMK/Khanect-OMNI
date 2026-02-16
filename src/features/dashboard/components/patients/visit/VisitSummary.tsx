
import { AlertCircle, Eye, Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface VisitSummaryProps {
  complaints?: string[];
  observation?: string;
  diagnoses?: string[];
}

const defaultProps = {
  complaints: ["Fever", "Caught", "Heart Burn"],
  observation: "Patient presented with sustained high fever and persistent cough. Examination reveals inflammation in the throat. Heart beat is slightly elevated but consistent.",
  diagnoses: ["Viral Infection", "Possible Bronchitis"]
};

export function VisitSummary({ 
  complaints = defaultProps.complaints, 
  observation = defaultProps.observation
}: VisitSummaryProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm h-full">
      {/* Complaints Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-accent-pink" />
          Patient's complain
        </h3>
        <div className="flex flex-wrap gap-2">
          {complaints.map((item) => (
            <Badge 
              key={item} 
              variant="secondary" 
              className="bg-cream-dark text-foreground px-4 py-1.5 text-sm font-normal rounded-full border-0"
            >
              {item}
            </Badge>
          ))}
        </div>
      </div>

      {/* Observation Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <Eye className="h-5 w-5 text-accent-green" />
          Observation
        </h3>
        <p className="text-sm text-foreground/80 leading-relaxed bg-cream/50 p-4 rounded-xl">
          {observation}
        </p>
      </div>
    </div>
  );
}
