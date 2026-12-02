import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { SearchIcon } from "lucide-react";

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
    <InputGroup className="flex-1 max-w-md">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="text"
        size="lg"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </InputGroup>
  );
}
