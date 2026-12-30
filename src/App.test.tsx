// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '@/App'

const goal = {
  id: '1',
  stroke: '50 Freestyle',
  targetTime: '29.00',
  currentBest: '30.00',
  achieved: false,
}

const answerWith = (saved: Record<string, unknown>) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => Response.json({ value: saved[url.split('/').pop()!] ?? null }))
  )

beforeEach(() => localStorage.clear())
afterEach(cleanup)

it('leaves out the goals section while no goal is saved', async () => {
  answerWith({})
  render(<App />)
  await vi.waitFor(() =>
    expect(fetch).toHaveBeenCalledWith('/api/kv/swimming-goals', expect.anything())
  )
  expect(screen.queryByText('Swimming Goals')).toBeNull()
})

it('shows the goals section once a goal is saved', async () => {
  answerWith({ 'swimming-goals': [goal] })
  render(<App />)
  expect(await screen.findByText('Swimming Goals')).toBeDefined()
})
