import type { Context, Env } from './http'
import * as kv from './kv'
import * as messages from './messages'
import * as photos from './photos'

type Handler = (context: Context) => Promise<Response>

// Which code answers which address and method. A group in the pattern becomes params[<its name>].
const ROUTES: { pattern: RegExp; methods: Record<string, Handler> }[] = [
  {
    pattern: /^\/api\/kv\/(?<key>[^/]+)\/?$/,
    methods: { GET: kv.onRequestGet, PUT: kv.onRequestPut },
  },
  { pattern: /^\/api\/messages\/?$/, methods: { POST: messages.onRequestPost } },
  {
    pattern: /^\/api\/photos\/(?<id>[^/]+)\/?$/,
    methods: {
      GET: photos.onRequestGet,
      PUT: photos.onRequestPut,
      DELETE: photos.onRequestDelete,
    },
  },
]

// Runs for /api/* only (see runWorkerFirst in cloudflare.config.ts).
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    for (const { pattern, methods } of ROUTES) {
      const match = pattern.exec(pathname)
      const handler = methods[request.method]
      if (match && handler) return handler({ request, env, params: match.groups ?? {} })
    }
    return env.ASSETS.fetch(request)
  },
}
