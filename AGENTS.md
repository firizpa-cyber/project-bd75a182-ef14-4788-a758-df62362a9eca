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

## Project rules
- Frontend-only phase: all data lives in `src/lib/store.ts` (useSyncExternalStore + localStorage), seeded from `src/lib/seed.ts`. Why: user asked for no backend yet; swap the store for Cloud later.
- Mock auth in `src/lib/auth.ts`; `AppShell` gates every page and renders only after hydration. Why: session is in localStorage, avoids SSR mismatch.
- Product photos are CDN assets in `src/assets/products` (white square), listed in `src/lib/product-images.ts`; cards show them with object-contain on white. Why: uniform card look.
- Bump the store key version in `store.ts` when seed data changes. Why: old localStorage would hide new seed.
- All dialogs use `src/components/crm/BottomSheet.tsx` (slides up from the bottom, swipe to close); never use centered Dialog or side Sheet. Why: user wants one modern bottom-sheet style.
- Currency comes from `CURRENCY` in `src/lib/format.ts`; never hard-code it in components.
- Visual theme: green nature "bird" style — tokens in `src/styles.css`, `NatureBackground` (blobs + falling leaves) behind login and AppShell, illustration `src/assets/nature/green_bird.webp.asset.json`. Why: user chose this look for the whole app.
- Sounds are synthesized with WebAudio in `src/lib/sound.ts` (tap on every button, bird/wind ambience, success); toggle via `SoundButton`, stored in localStorage. Why: no audio files to host, user can mute.
