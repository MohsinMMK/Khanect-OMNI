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

  it('renders the current date from system time', () => {
    render(<RightSidebar />)

    // January 2027 based on the mocked system time
    expect(screen.getByText('January 2027')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'January 15' })).toBeInTheDocument()
  })
})
