import { Input } from "@khanect/ui";
import { MagnifyingGlass } from "@/components/icons/hugeicons";

interface StaffSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function StaffSearchBar({
  value,
  onChange,
  placeholder = "Search...",
}: StaffSearchBarProps) {
  return (
    <div className="relative flex-1 max-w-md">
      <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9 h-10"
      />
    </div>
  );
}
