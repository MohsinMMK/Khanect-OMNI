
import { Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExaminationCardProps {
  exam?: {
    doctor: string;
    specialty: string;
    notes: string;
    date: string;
  };
}

const defaultExam = {
  doctor: "Dr. Sarah Smith",
  specialty: "General Physician",
  notes: "Physical examination highlights mild inflammation in the pharynx. Lymph nodes are slightly swollen but not tender. Lungs sound clear.",
  date: "Today, 10:15 AM"
};

export function ExaminationCard({ exam = defaultExam }: ExaminationCardProps) {
  return (
    <div className="bg-accent-yellow rounded-2xl p-6 shadow-sm relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-card/30" />
      <div className="absolute right-10 bottom-4 w-12 h-12 rounded-full bg-card/20" />
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-card/40 flex items-center justify-center">
              <Stethoscope className="h-5 w-5 text-sidebar" />
            </div>
            <div>
              <h3 className="font-semibold text-sidebar">Physical Examination</h3>
              <p className="text-xs text-sidebar/70">{exam.date}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-card/50 rounded-xl p-4 backdrop-blur-sm mb-4">
          <p className="text-sm text-sidebar font-medium leading-relaxed">
            &quot;{exam.notes}&quot;
          </p>
        </div>
        
        <div className="flex justify-between items-center text-sm">
          <div>
            <p className="font-semibold text-sidebar">{exam.doctor}</p>
            <p className="text-xs text-sidebar/70">{exam.specialty}</p>
          </div>
          
          <Button size="sm" variant="ghost" className="hover:bg-sidebar/10 text-sidebar font-medium">
            View Report
          </Button>
        </div>
      </div>
    </div>
  );
}
