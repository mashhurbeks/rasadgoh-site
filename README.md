# Rasadgoh site

Static landing page for Rasadgoh, an AI API router: 72 models from 15 companies behind one API key, priced in so'm and paid with local cards (Uzcard, Humo). The interface is in Uzbek, in Latin and Cyrillic script.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Markup, styles and page logic. The model list (`CO`, `models`) and the edit-here settings sit at the top of the inline script. |
| `i18n.js` | Interface text: `KEYS`, `T.uz` (Latin), `T.cyr` (Cyrillic), month names. |
| `models-i18n.js` | One description per model, in `DK` order, for both scripts. |
| `gate.js` | The live 3D ring in the hero (three.js bundle). Falls back to `img/gate.webp` without WebGL. |
| `img/` | Mark, touch icon, share image, ring posters, category and calculator art. |
| `logo/` | Company logos. |
| `vercel.json` | Rewrites `/model-slug` to the page so direct model links work. |

## Settings to change

At the top of the script in `index.html`:

- `APP_URL`: sign-up page. While it is empty, the sign-up button shows a disabled "coming soon" state.
- `API_URL`: base URL shown in the code samples. It is a placeholder until the API domain exists.
- `UPDATED`: the date the prices refer to.

## Prices

Each model's `p: [input, output]` is so'm per 1M tokens: the OpenRouter list price in USD multiplied by the Central Bank of Uzbekistan rate of 12 303.85 so'm per dollar on 31.12.2026, rounded to whole so'm. No markup is applied. Edit `p` to set Rasadgoh's own prices.

## Direct links

`/claude-opus-5.6` or `?model=claude-opus-5.6` opens that model's card. `?yozuv=cyr` opens the page in Cyrillic.

## Credits

- Company logos: [Lobe Icons](https://github.com/lobehub/lobe-icons), MIT licence. Logos and model names belong to their owners.
- 3D runtime: [three.js](https://threejs.org), MIT licence (notice kept in `gate.js`).
- Font: [Geist](https://fonts.google.com/specimen/Geist) via Google Fonts, SIL Open Font Licence.
