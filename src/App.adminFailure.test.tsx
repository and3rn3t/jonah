// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '@/App'

// What a visitor gets when the admin panel's file is missing right after a deploy
vi.mock('@/components/AdminPanel', () => {
  throw new Error('Failed to fetch dynamically imported module')
})

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ value: null }))
  )
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(cleanup)

it('keeps the page up when the admin panel fails to load', async () => {
  render(<App />)
  expect(await screen.findByRole('button', { name: /admin panel stopped working/ })).toBeDefined()
  expect(screen.getByText("Let's Connect!")).toBeDefined()
})
