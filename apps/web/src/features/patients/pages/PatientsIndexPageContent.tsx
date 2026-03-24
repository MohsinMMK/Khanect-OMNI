'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search, User, Filter, X } from '@/components/icons/phosphor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { patients, visitTypeConfig } from '@/features/patients/components'
import { NewPatientSheet } from '../components/NewPatientSheet'

interface PatientsIndexPageContentProps {
  title: string
  description: string
  detailsBasePath: string
  createHref?: string
}

export function PatientsIndexPageContent({
  title,
  description,
  detailsBasePath,
  createHref,
}: PatientsIndexPageContentProps) {
  const router = useRouter()
  const normalizedBasePath = detailsBasePath.endsWith('/')
    ? detailsBasePath.slice(0, -1)
    : detailsBasePath
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [ageRange, setAgeRange] = useState<{ min: string; max: string }>({ min: '', max: '' })
  const [genderFilter, setGenderFilter] = useState<string>('all')

  const handlePatientCreated = (patientId: string) => {
    router.push(`${normalizedBasePath}/${patientId}`)
  }

  const filteredPatients = patients.filter((patient) => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      if (
        !patient.name.toLowerCase().includes(query) &&
        !patient.patientId.toLowerCase().includes(query)
      ) {
        return false
      }
    }

    if (ageRange.min) {
      const min = parseInt(ageRange.min, 10)
      if (!isNaN(min) && patient.age < min) return false
    }

    if (ageRange.max) {
      const max = parseInt(ageRange.max, 10)
      if (!isNaN(max) && patient.age > max) return false
    }

    if (genderFilter !== 'all' && patient.gender.toLowerCase() !== genderFilter.toLowerCase()) {
      return false
    }

    return true
  })

  return (
    <div className="min-h-screen bg-muted font-sans">
      <div className="mb-10 max-w-[1800px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="text-muted-foreground font-medium mt-2">{description}</p>
        </div>

        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <div className="w-full md:w-80">
            <InputGroup className="h-10 rounded-lg flex items-center">
              <InputGroupInput
                id="patient-search-input"
                placeholder="Search patients..."
                className="text-sm font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <InputGroupAddon align="inline-start">
                <InputGroupText>
                  <Search className="size-4" />
                </InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </div>

          <div className="flex items-center gap-2">
            <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <PopoverTrigger
                render={<Button type="button" variant="outline" className="h-10 rounded-md px-4 font-medium" />}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4" align="end">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-foreground">Filter</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 rounded-full"
                    onClick={() => setIsFilterOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label>Age Range</Label>
                      <button
                        type="button"
                        className="text-primary text-xs hover:underline"
                        onClick={() => setAgeRange({ min: '', max: '' })}
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Min age"
                        type="number"
                        value={ageRange.min}
                        onChange={(e) => setAgeRange((prev) => ({ ...prev, min: e.target.value }))}
                      />
                      <Input
                        placeholder="Max age"
                        type="number"
                        value={ageRange.max}
                        onChange={(e) => setAgeRange((prev) => ({ ...prev, max: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label>Gender</Label>
                      <button
                        type="button"
                        className="text-primary text-xs hover:underline"
                        onClick={() => setGenderFilter('all')}
                      >
                        Clear
                      </button>
                    </div>
                    <Select
                      value={genderFilter}
                      onValueChange={(nextValue) => setGenderFilter(nextValue ?? 'all')}
                    >
                      <SelectTrigger className="w-full bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[70] min-w-[140px]">
                        <SelectItem value="all">All Genders</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6 flex justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setAgeRange({ min: '', max: '' })
                      setGenderFilter('all')
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => setIsFilterOpen(false)}
                  >
                    Apply Now
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {createHref ? (
              <Button
                className="h-10 rounded-md px-4 font-medium"
                onClick={() => setIsCreateSheetOpen(true)}
              >
                <span className="mr-2">+</span>
                Add Patient
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredPatients.map((patient) => {
          const config = visitTypeConfig[patient.visitType] || visitTypeConfig.Consultation
          const IconComponent = config.icon

          return (
            <Link
              href={`${normalizedBasePath}/${patient.id}`}
              key={patient.id}
              className="group block"
            >
              <div className="bg-card/60 backdrop-blur-xl rounded-2xl p-6 shadow-soft border border-border/50 transition-all duration-300 hover:shadow-elevated hover:-translate-y-0.5 h-full flex flex-col relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/10" />

                <div className="flex justify-between items-start mb-5 relative z-10">
                  <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center border border-border/50 shadow-inner transition-colors group-hover:border-primary/30">
                    <User className="h-6 w-6 text-muted-foreground drop-shadow-sm transition-colors group-hover:text-primary" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-muted text-muted-foreground border border-border/50 shadow-sm transition-colors group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20">
                    {patient.time}
                  </span>
                </div>

                <div className="mb-6 relative z-10">
                  <h3 className="font-bold text-xl text-foreground transition-colors tracking-tight group-hover:text-primary">
                    {patient.name}
                  </h3>
                  <p className="text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wider">
                    {patient.patientId}
                  </p>
                </div>

                <div className="mt-auto flex flex-col gap-3 relative z-10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground">Age</span>
                    <span className="font-bold text-foreground">
                      {patient.age} <span className="text-xs font-semibold text-muted-foreground">Y.O</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground">Gender</span>
                    <span className="font-bold text-foreground">{patient.gender}</span>
                  </div>

                  {/* Divider line invisible but adds spacing */}
                  <div className="pt-4 mt-2 border-t border-border/50 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center border border-border/50 transition-colors group-hover:bg-primary/10">
                      <IconComponent className="h-3 w-3 text-muted-foreground transition-colors group-hover:text-primary" />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground truncate transition-colors group-hover:text-primary">
                      {patient.visitType}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {createHref ? (
        <NewPatientSheet
          isOpen={isCreateSheetOpen}
          onOpenChange={setIsCreateSheetOpen}
          onSuccess={handlePatientCreated}
        />
      ) : null}
    </div>
  )
}
