# Deploying to Cloudflare

The site runs as a Cloudflare Worker (a small program on Cloudflare) named `jonah-site`, at `jonahanderson.us`.
`cf` is Cloudflare's command line tool. It comes with `npm install`, and it reads `cloudflare.config.ts`, which has
the address, the storage the Worker uses, and which addresses run code.

A deploy is always by hand. Merging to `main` changes nothing on the live site.

## Deploy

```bash
npm install
npx cf auth login          # once per computer
npx cf deploy --dry-run    # checks everything and sends nothing
npm run deploy
```

## The first deploy (the move from Cloudflare Pages)

The site was a Cloudflare Pages project, `jonah-portfolio`, which `cf` can't deploy. The content, goals, messages and
photos stay where they are, and the Worker reads the same storage. Two things are different the first time:

1. **The admin password.** Cloudflare can't copy it over, so it has to be set on the Worker. Put
   `ADMIN_TOKEN=<the password>` in a file named `.env` (git ignores it), deploy with the command below, then delete the
   file. A deploy stops when the Worker has no `ADMIN_TOKEN`.

   ```bash
   npx cf deploy --secrets-file .env
   ```

2. **The address.** `cf` asks whether to point `jonahanderson.us` at the Worker, because it points at Pages. Say yes,
   and the Worker serves the site from then on.

To go back: remove `jonahanderson.us` under the Worker's **Domains** in the Cloudflare dashboard, then set it up again
under the Pages project's **Custom domains**. The Pages project still has the last version from before the move.

## Change the admin password

```bash
npx cf workers secrets update ADMIN_TOKEN --worker jonah-site --type secret_text
```

Nothing about the password is stored in KV, or in the browser beyond the current tab's session.

## Local development

`npm run dev` runs the site and the Worker together, with empty storage on your computer. To unlock the admin panel
there, put a password of your own in `.dev.vars` (git ignores it):

```bash
echo 'ADMIN_TOKEN=dev-secret' > .dev.vars
```

## Storage

Both exist already. These are the commands for a fresh account. Put the new KV id in `cloudflare.config.ts`.

```bash
npx cf kv namespaces create --title SITE_KV      # content, goals, photo list, contact messages
npx cf r2 buckets create --name jonah-photos     # gallery images
```

If the gallery still holds older photos inside KV, open the admin panel → Photos → **Move photos** once.

## Troubleshooting

- **What is live:** `npx cf workers deployments list --worker jonah-site`
- **What the Worker logs right now:** `npx cf observability tail --worker jonah-site`
- **The build fails:** run `npm run build`, which shows the same error.
