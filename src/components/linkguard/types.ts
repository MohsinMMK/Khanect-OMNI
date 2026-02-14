export type LinkguardNavItem = {
  label: string
  href: string
}

export type LinkguardMetric = {
  title: string
  value: string
  series: number[]
}

export type LinkguardLink = {
  shortUrl: string
  targetUrl: string
  date: string
  clicks: number
}
