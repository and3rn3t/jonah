import { describe, expect, it } from 'vitest'
import { getSocialUrl } from '@/lib/social'

describe('getSocialUrl', () => {
  it('accepts an https address and trims spaces', () => {
    expect(getSocialUrl(' https://example.com/swimmer ')).toBe('https://example.com/swimmer')
  })

  it.each([
    undefined,
    '',
    '@swimmer',
    'example.com/swimmer',
    'http://example.com/swimmer',
    'javascript:alert(1)',
  ])('refuses %s', (url) => {
    expect(getSocialUrl(url)).toBeNull()
  })
})
