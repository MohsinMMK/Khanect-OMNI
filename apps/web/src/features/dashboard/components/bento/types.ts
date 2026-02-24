export type DeviceKey = 'monitor' | 'laptop' | 'mobile' | 'tablet'
export type CensusKey = 'inpatient' | 'outpatient' | 'emergency' | 'icu'

export interface DonutSegment {
  key: string
  label: string
  value: number
  percent: number
  color: string
}

export interface DeviceSlice extends DonutSegment {
  key: DeviceKey
}

export interface CensusSlice extends DonutSegment {
  key: CensusKey
}

export interface BentoStat {
  label: string
  value: string
}
