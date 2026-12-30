// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { StatsDashboard } from '@/components/StatsDashboard'
import { SwimmingGoals } from '@/components/SwimmingGoals'
import { SwimmingTimeline } from '@/components/SwimmingTimeline'
import type { TimelineEvent } from '@/lib/types'

// These pages showed days and months one early in Iowa, so they are tested in its time zone
beforeAll(() => {
  vi.stubEnv('TZ', 'America/Chicago')
})

afterEach(cleanup)

afterAll(() => {
  vi.unstubAllEnvs()
})

const events: TimelineEvent[] = [
  {
    id: '1',
    date: Date.UTC(2024, 11, 1),
    eventType: 'competition',
    title: 'Test meet',
    stroke: '50 Freestyle',
    time: '30.00',
    description: '',
  },
]

it('timeline shows the day that was saved', () => {
  render(<SwimmingTimeline events={events} />)
  expect(screen.getByText('Dec 1, 2024')).toBeDefined()
})

it('stats show the month and the day that were saved', () => {
  render(<StatsDashboard events={events} />)
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Activity' }), { button: 0 })
  expect(screen.getByText('December 2024')).toBeDefined()
  expect(screen.getByText('Dec 1, 2024')).toBeDefined()
})

it('goals show the deadline that was saved', () => {
  render(
    <SwimmingGoals
      goals={[
        {
          id: '1',
          stroke: '50 Freestyle',
          targetTime: '29.00',
          currentBest: '30.00',
          deadline: '2027-03-01',
          achieved: false,
        },
      ]}
    />
  )
  expect(screen.getByText('Deadline: 3/1/2027')).toBeDefined()
})
