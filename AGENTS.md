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

## Application architecture
- Keep shared DOVE navigation, keepsake previews, and the client-only creator in focused components; content routes reuse these to maintain a consistent studio experience.
- Keepsake creation runs in the browser (live preview, 2160×2700 PNG export). Saving is optional: `src/lib/memory-api.ts` stores to Supabase REST when `SUPABASE_URL` + a key are set, and otherwise packs the memory into the share link itself (`/memory/s_…`), so the app never depends on a database being available.
- The card is always laid out on a fixed 1080×1350 canvas (`KeepsakeCard`) and scaled with CSS for display; PNG export captures that unscaled element.
- Keep stationery colours and shadows in global semantic tokens, with light-paper ink independent of site theme; shared previews and PNG exports must retain the same legible finish.
