<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

- Portfolio items are static data in src/lib/portfolio.ts (YouTube + Drive embeds), not DB rows — content changes rarely and needs no admin.
- Blog posts live in the posts table; public reads go through server fns with the publishable client, writes are admin-only via RLS + has_role.
- Admin roles are granted only by a database migration (no signup trigger); sign-ups never receive a role, so nobody can self-promote.
- Every public route sets head via pageHead(title, description, path) from src/lib/site.ts, which emits an absolute canonical + og:url on SITE_URL — one place controls the preferred domain.
- Every route declares staticData.sitemap; /sitemap.xml is derived from the router (src/lib/sitemap.ts) plus published blog posts, so new pages need only that flag.
- Brand images (logo, covers) are bundled imports from src/assets, not lovable-assets CDN pointers — the site is also served from hosting outside Lovable, where /__l5e/ asset URLs 404.
- Interactive cues (links, active nav, focus rings, labels) use the single `steel` token in src/styles.css; chrome gradients stay for headlines and primary buttons — one accent keeps navigation obvious without diluting the brand.
- The site uses one mid-dark colour theme: every colour token is defined once in `:root` of src/styles.css (html has no `dark` class, `color-scheme: dark` for native controls). Brand imagery (logo, hero) is used in its original form, so the ground must stay dark enough for a silver chrome mark.
- Public server reads (blog, sitemap) build their client via src/lib/public-supabase.ts, which falls back to build-time VITE_ values — the site is also hosted outside Lovable, where SUPABASE_* server variables are absent and the blog 500s without the fallback.
- The Discord invite lives once in DISCORD_URL (src/lib/site.ts); the floating chat button, closing CTAs, socials and the contact thank-you all read it, so a new invite is a one-line change.
- New standalone service offerings use public leaf routes with pageHead and sitemap flags; inquiry options extend SERVICES so dropdown validation and submission stay in sync without changing the stored text format.
- Seasonal campaigns live in src/components/Festive.tsx + src/lib/campaign.ts + one marked block in src/styles.css, so the campaign can be removed without touching page structure.
- Project planning uses a server-only AI Gateway stream, validated catalogue-bound output, and durable private usage counters; this keeps paid inference and credentials out of the browser.
- AI enquiry drafts travel via same-origin session storage referenced by a random ID, not project text in URLs; this keeps briefs out of URL logs until clients submit them.
- Approved service pricing seeds use a one-time database marker and existing service keys; reruns preserve administrator edits and never touch other service configurations.
- Public estimates and enquiry summaries apply the shared seasonalEstimate helper to original totals after minimum charges, never to already-discounted values.
