// @vitest-environment jsdom
import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SocialTab } from '@/components/admin/SocialTab'
import { TimelineTab } from '@/components/admin/TimelineTab'
import type { ContentTabProps } from '@/components/admin/types'
import { Tabs } from '@/components/ui/tabs'
import { defaultContent } from '@/content/defaults'

function Panel({ tab, start }: { tab: 'timeline' | 'social'; start: ContentTabProps['content'] }) {
  const [content, setContent] = useState(start)
  const Tab = tab === 'timeline' ? TimelineTab : SocialTab
  return (
    <Tabs value={tab}>
      <Tab content={content} setContent={setContent} />
    </Tabs>
  )
}

const dateBox = () => document.querySelector<HTMLInputElement>('input[type="date"]')!

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Chicago')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

it('gives a new event the local day in the evening, and the heading agrees with the date box', () => {
  vi.useFakeTimers({ now: new Date('2026-12-30T21:30:00-06:00'), toFake: ['Date'] })
  render(<Panel tab="timeline" start={{ ...defaultContent, timeline: [] }} />)
  fireEvent.click(screen.getByRole('button', { name: 'Add Event' }))
  expect(dateBox().value).toBe('2026-12-30')
  expect(screen.getByText('12/30/2026')).toBeDefined()

  fireEvent.change(dateBox(), { target: { value: '2024-12-01' } })
  expect(dateBox().value).toBe('2024-12-01')
  expect(screen.getByText('12/1/2024')).toBeDefined()
})

it('keeps the saved day when the date box is cleared', () => {
  const event = { ...defaultContent.timeline![0], date: Date.UTC(2024, 11, 1) }
  render(<Panel tab="timeline" start={{ ...defaultContent, timeline: [event] }} />)
  fireEvent.change(dateBox(), { target: { value: '' } })
  expect(dateBox().value).toBe('2024-12-01')
  expect(screen.getByText('12/1/2024')).toBeDefined()
})

it('explains an address that is not https', () => {
  const link = { name: 'X', platform: 'Twitch', username: 'x' }
  render(<Panel tab="social" start={{ ...defaultContent, socialLinks: [link] }} />)
  const address = screen.getByLabelText('Profile address')

  fireEvent.change(address, { target: { value: 'http://example.com/x' } })
  expect(screen.getByText(/must start with https/)).toBeDefined()

  fireEvent.change(address, { target: { value: 'https://example.com/x' } })
  expect(screen.queryByText(/must start with https/)).toBeNull()
})
