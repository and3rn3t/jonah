import { describe, expect, it } from 'vitest'
import type { Env } from '../../worker/http'
import worker from '../../worker/index'
import { adminHeaders, createEnv } from '../support/cloudflare'

const site = new Response('the site')

const setup = () => {
  const { env, kv, r2 } = createEnv()
  const withSite = { ...env, ASSETS: { fetch: async () => site } } as unknown as Env
  const send = (path: string, init?: RequestInit): Promise<Response> =>
    worker.fetch(new Request(`https://example.test${path}`, init), withSite)
  return { kv, r2, send }
}

describe('worker routes', () => {
  it('reads and stores a value under the key in the address', async () => {
    const { send, kv } = setup()
    const body = JSON.stringify({ value: [1] })

    expect(
      (await send('/api/kv/swimming-goals', { method: 'PUT', headers: adminHeaders(), body }))
        .status
    ).toBe(200)
    expect(kv.store.get('swimming-goals')).toBe('[1]')
    expect(await (await send('/api/kv/swimming-goals/')).json()).toEqual({ value: [1] })
  })

  it('takes a contact message', async () => {
    const { send } = setup()
    const body = JSON.stringify({ name: 'A', email: 'a@example.test', message: 'Hi' })
    expect((await send('/api/messages', { method: 'POST', body })).status).toBe(201)
  })

  it('stores, serves and removes a photo under the id in the address', async () => {
    const { send, r2 } = setup()
    const headers = { ...adminHeaders(), 'Content-Type': 'image/webp' }

    expect((await send('/api/photos/p1', { method: 'PUT', headers, body: 'x' })).status).toBe(201)
    expect((await send('/api/photos/p1')).headers.get('Content-Type')).toBe('image/webp')
    expect((await send('/api/photos/p1', { method: 'DELETE', headers })).status).toBe(200)
    expect(r2.store.size).toBe(0)
  })

  it.each([
    ['GET', '/api/messages'],
    ['POST', '/api/kv/site-content'],
    ['GET', '/api/kv'],
    ['GET', '/api/photos/a/b'],
    ['GET', '/api/nope'],
  ])('hands %s %s to the site', async (method, path) => {
    expect(await setup().send(path, { method })).toBe(site)
  })
})
