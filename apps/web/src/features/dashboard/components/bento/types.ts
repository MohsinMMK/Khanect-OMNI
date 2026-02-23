export type DeviceKey = 'monitor' | 'laptop' | 'mobile' | 'tablet'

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

export interface BentoStat {
  label: string
  value: string
}
