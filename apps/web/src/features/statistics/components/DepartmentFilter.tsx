'use client'

import { Building2 } from '@/components/icons/phosphor'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface DepartmentFilterProps {
  value: string
  onChange: (value: string) => void
}

export function DepartmentFilter({ value, onChange }: DepartmentFilterProps) {
  return (
    <Select value={value} onValueChange={(nextValue) => onChange(nextValue ?? 'all')}>
      <SelectTrigger className="w-[200px] bg-background">
        <Building2 className="mr-2 h-4 w-4 opacity-50" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Departments</SelectItem>
        <SelectItem value="emergency">Emergency</SelectItem>
        <SelectItem value="surgery">Surgery</SelectItem>
        <SelectItem value="pediatrics">Pediatrics</SelectItem>
        <SelectItem value="general">General Medicine</SelectItem>
        <SelectItem value="icu">ICU</SelectItem>
      </SelectContent>
    </Select>
  )
}
