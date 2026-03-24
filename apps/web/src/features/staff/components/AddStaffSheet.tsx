'use client'

import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { StaffMember } from '../types'
import { DAY_LABELS } from '../types'

interface AddStaffSheetProps {
  isOpen: boolean
  setIsOpen: (v: boolean) => void
  label: string
  onAdd: (member: StaffMember) => void
}

export function AddStaffSheet({ isOpen, setIsOpen, label, onAdd }: AddStaffSheetProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)

    // Create new member from form data
    const newMember: StaffMember = {
      id: Math.random().toString(36).substr(2, 9),
      name: String(formData.get('firstName')) + ' ' + String(formData.get('lastName')),
      specialty: String(formData.get('specialty')),
      phone: String(formData.get('phone')),
      email: String(formData.get('email')),
      workingDays: Array.from({ length: 7 }).map((_, i) => formData.get(`day-${i}`) === 'on'),
      departments: [String(formData.get('department'))],
      type: String(formData.get('type')) as 'full-time' | 'part-time',
    }

    onAdd(newMember)

    toast.success(`${label} added successfully`, {
      description: `${newMember.name} has been added to the registry.`,
    })
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-[672px] data-[side=right]:sm:max-w-[672px] data-[side=right]:inset-y-3 data-[side=right]:right-3 data-[side=right]:h-[calc(100%-24px)] sm:rounded-2xl border border-border">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-xl">Add new {label.toLowerCase()}</SheetTitle>
          <SheetDescription className="mt-1.5 text-sm">
            Enter the details below. They will receive an invitation email to activate their
            account.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="flex flex-col gap-8">
              {/* Personal Details Section */}
              <div className="flex flex-col gap-4">
                <h4 className="text-sm font-semibold text-foreground">Personal Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="firstName" className="text-xs text-muted-foreground">
                      First name
                    </Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      placeholder="Sarah"
                      required
                      className="h-10"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="lastName" className="text-xs text-muted-foreground">
                      Last name
                    </Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      placeholder="Connor"
                      required
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="email" className="text-xs text-muted-foreground">
                    Email address
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="sarah.connor@khanect.health"
                    required
                    className="h-10"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone" className="text-xs text-muted-foreground">
                    Phone number
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="040 2345-6789"
                    required
                    className="h-10"
                  />
                </div>
              </div>

              <div className="h-px w-full bg-border" />

              {/* Professional Details Section */}
              <div className="flex flex-col gap-4">
                <h4 className="text-sm font-semibold text-foreground">Professional Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="specialty" className="text-xs text-muted-foreground">
                      Role / Specialty
                    </Label>
                    <Input
                      id="specialty"
                      name="specialty"
                      placeholder={label === 'Doctor' ? 'Cardiology' : 'Head Nurse'}
                      required
                      className="h-10"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="department" className="text-xs text-muted-foreground">
                      Department
                    </Label>
                    <Input
                      id="department"
                      name="department"
                      placeholder="e.g. ICU"
                      required
                      className="h-10"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="type" className="text-xs text-muted-foreground">
                      Employment Type
                    </Label>
                    <Select defaultValue="full-time" name="type">
                      <SelectTrigger id="type" className="h-10 w-full">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="status" className="text-xs text-muted-foreground">
                      Initial Status
                    </Label>
                    <Select defaultValue="active" name="status">
                      <SelectTrigger id="status" className="h-10 w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="on-leave">On Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <Label className="text-xs text-muted-foreground">Working Days</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {DAY_LABELS.map((day, idx) => (
                      <div key={day + idx} className="flex items-center gap-2">
                        <Checkbox
                          id={`day-${idx}`}
                          name={`day-${idx}`}
                          defaultChecked={idx > 0 && idx < 6} // Mon-Fri default checked
                          className="h-4 w-4 rounded border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                        />
                        <label
                          htmlFor={`day-${idx}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][idx]}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SheetFooter className="mt-auto border-t border-border bg-muted/10 px-6 py-4 sm:flex-row sm:justify-end sm:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              Add {label.toLowerCase()}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
