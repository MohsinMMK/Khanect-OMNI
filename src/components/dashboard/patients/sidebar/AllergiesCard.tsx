
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AllergiesCardProps {
  count?: number;
  items?: string[];
}

export function AllergiesCard({ count = 2, items = ["Peanuts", "Penicillin"] }: AllergiesCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-red-50 p-1.5 rounded-full text-red-500">
            <AlertCircle className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-gray-900">Allergies</h3>
        </div>
        <Badge variant="secondary" className="bg-red-100 text-red-600 hover:bg-red-100">
          {count} alerts
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((allergy, index) => (
          <span 
            key={index} 
            className="px-3 py-1.5 rounded-lg bg-gray-50 text-sm font-medium text-gray-700 border border-gray-100"
          >
            {allergy}
          </span>
        ))}
      </div>
    </div>
  );
}
