import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RightSidebar } from './RightSidebar'

describe('RightSidebar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-15T10:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the fixed dashboard mock date instead of the current runtime date', () => {
    render(<RightSidebar />)

    expect(screen.getByText('March 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'March 9' })).toBeInTheDocument()
  })
})
