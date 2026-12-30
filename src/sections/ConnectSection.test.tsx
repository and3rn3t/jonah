// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ConnectSection } from '@/sections/ConnectSection'

afterEach(cleanup)

describe('ConnectSection', () => {
  it('links to an address and leaves out entries that have none', () => {
    render(
      <ConnectSection
        socialLinks={[
          {
            name: 'With address',
            platform: 'YouTube',
            username: '@a',
            url: 'https://example.com/a',
          },
          { name: 'Without address', platform: 'Twitch', username: 'b' },
        ]}
      />
    )
    const link = screen.getByRole('link', { name: /With address/ })
    expect(link.getAttribute('href')).toBe('https://example.com/a')
    expect(screen.queryByText('Without address')).toBeNull()
  })

  it('shows only the contact form when no entry has an address', () => {
    render(<ConnectSection socialLinks={[{ name: 'X', platform: 'Twitch', username: 'b' }]} />)
    expect(screen.queryByText('Social Media')).toBeNull()
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeDefined()
  })
})
