// How Cloudflare hosts the site. Read by cf, Cloudflare's command line tool.
import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'jonah-site',
    compatibilityDate: '2026-10-01',
    entrypoint: './worker/index.ts',
    // Every deploy points this address at the Worker, taking it over from whatever held it before.
    domains: ['jonahanderson.us'],
    assets: {
      // An address that doesn't exist shows the home page.
      notFoundHandling: 'single-page-application',
      // Only these addresses run the code in worker/. Cloudflare serves everything else for free.
      runWorkerFirst: ['/api/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      // The site's content, goals, photo list and contact messages
      SITE_KV: bindings.kv({ id: 'f1fca4cc24954a3792e87664f18376fe' }),
      // Gallery images (worker/photos.ts)
      PHOTOS: bindings.r2({ name: 'jonah-photos' }),
      // The admin panel's password. Its value is never in this file: see DEPLOYMENT.md.
      ADMIN_TOKEN: bindings.secret(),
    },
  },
})
