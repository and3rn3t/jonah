import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const tokensIn = (file: string, selector: string): string[] => {
  const css = readFileSync(`src/${file}`, 'utf8')
  const block = css.split(`\n${selector} {\n`)[1]?.split('\n}')[0] ?? ''
  return [...block.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name)
}

describe('theme colors', () => {
  it.each([':root', '.dark'])(
    'main.css does not override the palette of index.css in %s',
    (selector) => {
      const palette = tokensIn('index.css', selector)
      expect(palette).toContain('--primary')

      const repeated = tokensIn('main.css', selector).filter((name) => palette.includes(name))
      // The corner radius is set in main.css on purpose.
      expect(repeated.filter((name) => name !== '--radius')).toEqual([])
    }
  )
})
