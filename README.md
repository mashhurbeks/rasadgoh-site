# Rasadgoh site

Static site for Rasadgoh, an AI API router: 72 models from 15 companies behind one API key, priced in so'm and paid with local cards (Uzcard, Humo). The interface is in Uzbek, in Latin and Cyrillic script.

It has two parts:

- **Landing page** (`/`): models with reseller prices and discount badges, a sortable price comparison table, bundles, a monthly cost calculator and FAQ.
- **Demo dashboard** (`/#/kabinet`): overview, API keys, playground, packages, docs quickstart, Telegram top-up and settings. It is a demo. Everything is stored in the visitor's browser (`localStorage`, key `rg-demo`); there is no backend, no real API call and no real payment.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Markup, styles and landing logic. The settings block, the company list (`CO`) and the model list (`models`) sit at the top of the inline script. |
| `app.js` | The demo dashboard (hash routes `#/kabinet/...`). |
| `i18n.js` | Interface text: `KEYS`, `T.uz` (Latin), `T.cyr` (Cyrillic), month names. |
| `models-i18n.js` | One description per model, in `DK` order, for both scripts. |
| `gate.js` | The live 3D ring in the hero (three.js bundle). Falls back to `img/gate.webp` without WebGL. |
| `img/`, `logo/` | Images and company logos. |
| `vercel.json` | Rewrites `/model-slug` to the page so direct model links work. |

## Settings to change

At the top of the inline script in `index.html`:

| Setting | Now | What it does |
| --- | --- | --- |
| `APP_URL` | empty | Sign-up page. While empty, the sign-up button shows a disabled "coming soon" state. |
| `API_URL` | `https://api.rasadgoh.uz/v1` (placeholder) | Base URL in code samples and docs. |
| `TELEGRAM_USERNAME` | empty | Telegram account or bot for top-ups, without `@`. While empty, the "Telegram'da yozish" button is disabled; the prepared message can still be copied. |
| `MARKUP`, `UZS` | `1.5`, `12000` | Shown in the formula note and used for the discount maths. The prices themselves are precomputed in `models[].p`. |
| `UPDATED` | `2026-12-31` | Date the prices refer to. |

## Prices

**Rasadgoh price** (so'm per 1M tokens, input and output separately):

```
p = ceil10( base_usd × 1.5 × 12 000 )
```

`ceil10` rounds up to the next 10 so'm, so the price never falls below the formula.

**Base price** (`b`, USD per 1M tokens), snapshot of 31.12.2026:

- `bs: 'n'`: NaraRouter list price from `https://router.bynara.id/api/pricing`. Nara publishes credits per 1K tokens, where 1 credit = 1 IDR; they are converted with Nara's own `usd_to_idr` from the same file (18 498.62). 20 models.
- `bs: 'l'`: the model is not on NaraRouter, so the OpenRouter list price is used instead. 52 models. They are marked with `*` in the comparison table.

**Official price** (`o`, USD per 1M tokens; `os` names the source): the model owner's own standard-tier API price, taken from the OpenRouter endpoints API where the provider is the model's maker. Flex, batch, priority, fast and high-speed tiers are excluded. Where the owner lists several standard rates (for example off-peak and peak), the lowest is used, so discounts are never overstated. Anthropic and DeepSeek figures were checked against their own pricing pages. 13 models have no first-party price, and `o` is omitted for them.

**Discount** is shown only where the official price is known and Rasadgoh is cheaper on both input and output:

```
discount = floor( 100 × (1 − (3·p_in + p_out) / 12 000 / (3·o_in + o_out)) ) %
```

Input and output are blended 3:1, the same ratio the calculator uses. Per-direction discounts appear in the comparison table and the model card. At these prices, 18 models are cheaper than official (up to −93%), 41 are not, and 13 have no known official price.

## Direct links

`/claude-opus-5.6` or `?model=claude-opus-5.6` opens that model's card. `?yozuv=cyr` opens the page in Cyrillic. `#/kabinet/kalitlar` (and `sinov`, `tariflar`, `hujjatlar`, `toldirish`, `sozlamalar`) opens a dashboard view.

## Demo dashboard notes

- API keys are generated in the browser as `rsd-` plus 40 random characters. The full key is shown once. Only the masked form (`rsd-…last4`) and a SHA-256 hash are stored.
- Playground replies are canned and streamed word by word. Tokens are estimated at about 4 characters per token. The cost is deducted from the demo balance and logged as a request; when the balance is too low, the request is logged with status 402.
- Top-up packages carry a bonus: +5% from 200 000 so'm, +10% from 500 000, +15% from 1 000 000. "To'lovni tasdiqlash (demo)" credits the demo balance immediately.

## Credits

- Company logos: [Lobe Icons](https://github.com/lobehub/lobe-icons), MIT licence. Logos and model names belong to their owners.
- 3D runtime: [three.js](https://threejs.org), MIT licence (notice kept in `gate.js`).
- Font: [Geist](https://fonts.google.com/specimen/Geist) via Google Fonts, SIL Open Font Licence.
