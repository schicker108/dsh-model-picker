# Model picker — centered, provider-first

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) client bundle that
replaces the composer's anchored model dropdown with a **centered floating dialog**.

![Provider step](docs/shot-1-providers.png)

![Model step with descriptions and meta strips](docs/shot-2-models.png)

![Hover card with the full information](docs/shot-3-tooltip.png)

![Teamwork switch beside the picker](docs/shot-5-teamwork.png)

![Mobile layout](docs/shot-4-mobile.png)

Beside the trigger sits the **agent-teamwork switch** — the toggle that used to live inside
the shipped model menu (whose options slot a shadowing seat cannot re-host). It drives the
same `remote.agentTeams.setEnabled` as the shipped entry, shows the same projection state,
and turning it **off after the session already sent model requests opens the same
confirmation** (shipped wording verbatim) before disabling.

1. **Step 1 — provider**: pick the provider first (DeepSeek Account, DeepSeek, third-party
   routes…), with per-provider load failures shown as retry rows.
2. **Step 2 — model**: the chosen provider's models as a list, each row carrying the
   model's **description** (catalog first, then the models.dev / OpenRouter one-liner
   when the catalog has none) plus a **meta strip**: cost per 1M, context window, Vision
   tag, benchmark rank (cloud), on-disk size + quant (local), and our local-bench score,
   speed and best-for. Descriptions clamp to 3 lines and **hovering a description or the
   meta strip opens a styled DSH Tooltip card with the full picture**: complete
   description, list price (or "Free"), context, Vision/reasoning/tool-calling/open-weights
   flags, knowledge cutoff, benchmark rank with metric and score + source, disk size and
   the local-bench run. Free OpenRouter variants show `Free` and still get context,
   reasoning flag and rank (the join strips `:free`/`-free` variant tags).
   Plus a badge, a check mark for the current selection, an in-row reasoning-effort
   chooser, and a search field that filters within the provider by **name, description
   and meta** — "coding", "intelligence" or "image" all find rows by what they say
   (modality synonyms included: image/vision/photo, audio/voice, pdf).

## Where the meta data comes from

`GET /model-picker/meta` (host half in `index.js`) — every source is plain HTTP or disk,
memoized, **zero LLM tokens**:

| Part | Source | Refresh |
|---|---|---|
| Cost, context, Vision | `models.dev/api.json`, costs overlaid with `~/.dsh/clinebot-prices.json` | 6 h memo |
| Description fallback ("best to use for") | models.dev's own `description`, then `openrouter.ai/api/v1/models` (both free, public) | 6 h memo |
| Local size + quant | Ollama `GET /api/tags` (localhost) | 5 min memo |
| Local bench score/speed/best-for | newest `local-bench-runs/<run>/summary.json` rows | 10 min memo |
| Cloud benchmark rank (`#24 AA`) | `benchmarks.json` — Artificial Analysis Intelligence Index, 78 models, fetched once (by a subagent) and bundled | manual refresh |

The benchmark rank matches model ids with a punctuation-fold join (`v4.1` = `v4-1`), so
ids the source lacks (e.g. `glm-5.3`, `qwen3.8-max`, `kimi-k3`) simply show no rank.
A missing source degrades to fewer parts in the strip, never wrong data. To refresh the
rankings, re-run the fetch and replace `benchmarks.json`.

The dialog is portaled to `document.body`, centered with a mask backdrop; Escape or a
backdrop click closes (Escape steps back from models to providers first).

## How it works

- Registers into the `conversation.input.model` single slot with `priority: -1` (lowest
  renders; the shipped seat is at 0). Verified: without an explicit priority the slot core
  refuses the registration as a clash.
- Data rides the same per-session `ModelDirectory` store as the shipped seat and the
  `/model` popup — selections stay two-way synced, and no credentials or connection URLs
  reach the component.
- Trigger button in the composer keeps the shipped look (model name + effort caption);
  only the menu is "unplugged" into the center of the screen.

## Install

DeepSeek Harness → **Plugins → Add plugin**, source:

```
git+https://github.com/schicker108/dsh-model-picker.git
```

or from a checkout next to this repo: `plugin_manager` `install_bundle` with
`link:<path-to-checkout>` (how this machine runs it). Client-side change: hard refresh
the GUI (Ctrl+Shift+R) after install or update.

The bundle is listed in the [DSH Plugin Marketplace](https://github.com/bradeGithub/DSH-Plugins-Marketplace)
(GitHub topic [`dsh-plugin`](https://github.com/topics/dsh-plugin)).

Revert: remove `@local/model-picker` in the plugin manager — the shipped anchored dropdown
returns.

## Scope / non-goals (v1)

- **Child slots are not re-hosted.** The shipped seat already declares
  `conversation.input.model.label` and `.options`, and a second declaration is refused, so
  this seat cannot declare them. Label extensions such as `@local/model-hints` (price
  subtitle) therefore do not render in the composer. The **agent-teamwork switch from the
  options slot IS restored**: this bundle renders an equivalent toggle beside the trigger
  (same remote, same projection, same confirmation flow — see above). Removing the bundle
  restores the shipped menu and both original extensions.
- The `/model` command popup keeps its shipped provider-grouped rendering.
- The Settings → Models management pages are untouched.
- Strings are English only (`en`); the locale service falls back to `en` per key.

## Verify

Verified in the running GUI (Playwright, 2026-12-14), all after the final edits:

- **Dialog flow**: centered dialog; provider step (counts + in-use marker); model step with
  descriptions, meta strips and search; Escape steps back, second Escape closes; model
  switch updates the trigger; `/model` popup shows the same ✓-selection; effort chips.
- **Search**: single-word and multi-word token matching (`coding`, `intelligence`, `image`,
  `free nemotron`, …); no-match shows the empty state.
- **Hover**: DSH Tooltip card with the complete information (full description, price,
  context, flags, benchmark rank + score + source); no native-title double bubbles.
- **Mobile/narrow**: 390×844 → dialog 342×566 fully in viewport, zero horizontal
  overflow, body scrolls; 360×640 stress → 312×506 fits, heading fits exactly.
  `pointer: coarse` rules (full description inline, 16px search input) are in the CSS but
  **not emulated** by this harness (viewport resize ≠ coarse pointer) — untested on a real
  touch device.
- **Keyboard-only**: open → focus lands in the dialog; ↑/↓ walk rows; Enter steps into the
  provider list with focus on the **search input** (a fixed focus-drop bug); typing +
  Enter settles the first result; Escape steps back with focus on the back control; Escape
  closes with focus restored to the trigger; Tab/Shift+Tab cycle inside the dialog (Modal
  trap).
- Console: 0 errors; both halves pass `node --check`.

Not verified on a real device: touch taps (tooltip can't open on touch — hence the inline
full description above), Safari-specific behavior.

## License

MIT