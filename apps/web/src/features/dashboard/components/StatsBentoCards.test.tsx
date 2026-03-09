import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StatsBentoCards } from './StatsBentoCards'

describe('StatsBentoCards', () => {
  it('uses themed chart tokens for dashboard fills instead of neutral foreground grays', () => {
    const { container } = render(<StatsBentoCards />)

    expect(container.innerHTML).toContain('bg-chart-1/85')
    expect(container.innerHTML).toContain('bg-chart-2/75')
    expect(container.innerHTML).toContain('bg-chart-3/65')
    expect(container.innerHTML).not.toContain('bg-foreground/75')
    expect(container.innerHTML).not.toContain('bg-foreground/60')
  })
})
