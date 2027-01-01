# Rasadgoh site

Static site for Rasadgoh, an AI API router: 71 models from 23 companies behind one API key, priced in so'm and paid with local cards (Uzcard, Humo). The interface is in Uzbek, in Latin and Cyrillic script.

It has two parts:

- **Landing page** (`/`): the full model catalogue with reseller prices, discount badges, a sortable price comparison table, bundles, a monthly cost calculator and FAQ.
- **Demo dashboard** (`/#/kabinet`): overview, API keys, playground, packages, docs quickstart, Telegram top-up and settings. It is a demo. Everything is stored in the visitor's browser (`localStorage`, key `rg-demo`); there is no backend, no real API call and no real payment.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Markup, styles and landing logic. The settings block, the company list (`CO`) and the model list (`models`) sit at the top of the inline script. |
| `app.js` | The demo dashboard (hash routes `#/kabinet/...`). |
| `i18n.js` | Interface text: `KEYS`, `T.uz` (Latin), `T.cyr` (Cyrillic), month names. |
| `models-i18n.js` | One description per model, in `DK` order, for both scripts. Descriptions are built only from the fields in the pricing data (type, context, inputs, sizes, durations, voices). |
| `gate.js` | The live 3D ring in the hero (three.js bundle). Falls back to `img/gate.webp` without WebGL. |
| `logo/rasadgoh-logo.jpg` | The approved Rasadgoh logo (original file). |
| `logo/rasadgoh-mark.png`, `logo/rasadgoh-wordmark.png`, `logo/rasadgoh-lockup.png` | Transparent crops of the logo: orbit mark, RASADGOH wordmark, and both together. The header and footer use the mark and wordmark; in the light theme the wordmark is inverted to dark. |
| `img/favicon-32.png`, `img/favicon-192.png`, `img/icon-180.png` | Favicons and apple-touch icon cut from the orbit mark. |
| `img/`, `logo/` (other files) | Site images and company logos. |
| `vercel.json` | Rewrites `/model-id` to the page so direct model links work. |

## Settings to change

At the top of the inline script in `index.html`:

| Setting | Now | What it does |
| --- | --- | --- |
| `APP_URL` | empty | Sign-up page. While empty, the sign-up button shows a disabled "coming soon" state. |
| `API_URL` | `https://api.rasadgoh.uz/v1` (placeholder) | Base URL in code samples and docs. |
| `TELEGRAM_USERNAME` | empty | Telegram account or bot for top-ups, without `@`. While empty, the "Telegram'da yozish" button is disabled; the prepared message can still be copied. |
| `UZS` | `12000` | Converts official USD prices to so'm for the comparison. Rasadgoh's own prices are precomputed in `models`. |
| `UPDATED` | `2026-12-31` | Date the prices refer to. |

## Catalogue

Data source: the supplier's public pricing API, snapshot of 2026-12-31T23:41:19Z:

- `https://router.bynara.id/api/pricing`: every model, with token prices per 1 000 tokens, context and inputs
- `https://router.bynara.id/api/image-pricing`: price per image by size tier and quality
- `https://router.bynara.id/api/video-pricing`: price per second by resolution, allowed durations
- `https://router.bynara.id/api/speech-pricing`: price per 1 000 characters, voices
- `https://router.bynara.id/api/sound-pricing`: price per generation or per second

Every model in that list is included, and nothing else: 71 models, 41 text, 11 image, 13 video, 3 speech (TTS), 3 music and sound effects. By company: OpenAI 8, Anthropic 5, Google 7, xAI 4, DeepSeek 7, Zhipu AI 7, Qwen 3, Moonshot AI 2, MiniMax 5, Mistral 2, Meta 3, ByteDance 4, Kling 2, ElevenLabs 2, Suno 1, Liquid AI 2, ACE-Step 1, Krea 1, Pruna 1, Sand.ai 1, Nace AI 1, Subquadratic 1, TypeSafe 1. Model ids and names are the supplier's ids and display names. The company is the supplier's category for the model, except for `ace-step-15`, whose category is a host; it is shown as ACE-Step (co-led by ACE Studio and StepFun).

## Prices (internal)

The site shows only Rasadgoh's prices and the comparison with official prices. How the prices are derived is documented here and nowhere on the site.


Prices are in credits, where 1 credit = 1 IDR. They are converted to USD with the `usd_to_idr` value published in the same files (18 498.62). Then:

```
price_som = ceil10( credits / usd_to_idr × 1.5 × 12 000 )
```

`ceil10` rounds up to the next 10 so'm. Each model keeps its own unit:

| Type | Unit |
| --- | --- |
| text | input and output, per 1M tokens (from the per-1K price × 1 000) |
| image | per image, for each size tier (1K, 2K, 4K). Where quality levels differ within a tier, the highest is used. |
| video | per second, for each resolution; a separate price applies when the job has an input image |
| speech | per 1 000 characters, for each voice class (collapsed when all classes cost the same) |
| sound | per generation (music) or per second (sound effects) |

## Official prices and discounts

Official price means the model maker's own published price for the same model and the same unit, at the standard tier. Where the maker lists several standard rates (context length, off-peak and peak, regions, packages), the lowest is used, so discounts are never overstated. Flex, batch and priority tiers are ignored. Service variants of a model (`-free`, `-fast`, `-ultrafast`, `-eco`) are compared with the maker's price for the base model; this is stated on the model card. Modified (`abliterated`) models are not compared.

Discount or premium = `1 − (price_som / 12 000) / official_usd`. Text models blend input and output 3:1; a direction where both prices are 0 is ignored. Media models use their first tier in the list and table; the model card shows every tier. The orange "−X%" badge appears only when Rasadgoh is cheaper in every compared direction. When it is more expensive, the table and the model card show "+X%". When input and output disagree, the card shows both directions.

Current result: 28 models cheaper than official, 7 more expensive, 3 mixed, 33 without a verified official price.

| Model | Maker | Official source |
| --- | --- | --- |
| `gpt-6.3-astra` | OpenAI | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| `gpt-6.2-sol` | OpenAI | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| `gpt-6.1-terra` | OpenAI | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| `gpt-6-luna` | OpenAI | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| `gpt-6-luna-free` | OpenAI | [OpenAI](https://developers.openai.com/api/docs/pricing) (as `gpt-6-luna`) |
| `claude-opus-5.6` | Anthropic | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-sonnet-5.6` | Anthropic | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-opus-5.5` | Anthropic | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-sonnet-5.5` | Anthropic | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-haiku-5.5` | Anthropic | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `gemini-4-carbon` | Google | [Google](https://ai.google.dev/gemini-api/docs/pricing) |
| `gemini-helium` | Google | [Google](https://ai.google.dev/gemini-api/docs/pricing) |
| `nano-banana-3` | Google | [Google](https://ai.google.dev/gemini-api/docs/pricing) |
| `nano-banana-pro` | Google | [Google](https://ai.google.dev/gemini-api/docs/pricing) (as `gemini-3-pro-image`) |
| `gemini-omni-flash-1.2` | Google | [Google](https://ai.google.dev/gemini-api/docs/pricing) (as `gemini-omni-1.2-flash`) |
| `grok-4.7` | xAI | [xAI](https://docs.x.ai/docs/pricing) |
| `grok-imagine-2` | xAI | [xAI](https://docs.x.ai/docs/pricing) (as `grok-imagine-image-2.0`) |
| `grok-imagine-video` | xAI | [xAI](https://docs.x.ai/docs/pricing) |
| `xai-v1-tts` | xAI | [xAI](https://docs.x.ai/docs/pricing) |
| `deepseek-v4.1-flash-1214` | DeepSeek | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) |
| `deepseek-v4.1-flash-1214-fast` | DeepSeek | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) (as `deepseek-v4.1-flash-1214`) |
| `deepseek-v4.1-flash-1214-ultrafast` | DeepSeek | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) (as `deepseek-v4.1-flash-1214`) |
| `deepseek-v4.1-flash-eco` | DeepSeek | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) (as `deepseek-v4.1-flash-1214`) |
| `glm-5.4` | Zhipu AI | [Z.ai](https://docs.z.ai/guides/overview/pricing) |
| `glm-5.3` | Zhipu AI | [Z.ai](https://docs.z.ai/guides/overview/pricing) |
| `glm-5.3-flash` | Zhipu AI | [Z.ai](https://docs.z.ai/guides/overview/pricing) |
| `glm-5.3-flash-free` | Zhipu AI | [Z.ai](https://docs.z.ai/guides/overview/pricing) (as `glm-5.3-flash`) |
| `qwen4-35b` | Qwen | [Alibaba Cloud](https://www.alibabacloud.com/help/en/model-studio/model-pricing) (as `qwen4-35b-a3b`) |
| `qwen3.8-flash` | Qwen | [Alibaba Cloud](https://www.alibabacloud.com/help/en/model-studio/model-pricing) |
| `kimi-k3.1-pro` | Moonshot AI | [Moonshot AI](https://platform.moonshot.ai/docs/pricing/chat) |
| `minimax-m3` | MiniMax | [MiniMax](https://platform.minimax.io/docs/pricing/overview) |
| `minimax-m3.1-flash-fast` | MiniMax | [MiniMax](https://platform.minimax.io/docs/pricing/overview) (as `MiniMax-M3.1-Flash`) |
| `mistral-5-0-nano` | Mistral | [Mistral](https://docs.mistral.ai/inference/pricing) |
| `kling-v4` | Kling | [Kling](https://kling.ai/dev/pricing) |
| `kling-v4-flash` | Kling | [Kling](https://kling.ai/dev/pricing) |
| `elevenlabs-v4` | ElevenLabs | [ElevenLabs](https://elevenlabs.io/pricing/api) |
| `elevenlabs-sfx-v2` | ElevenLabs | [ElevenLabs](https://elevenlabs.io/pricing/api) |
| `jev-1.14.0` | TypeSafe | [TypeSafe](https://typesafe.ai/pricing) |

| Model | Why no official price |
| --- | --- |
| `gpt-image-2.6-flare` | OpenAI publishes token prices, not a price per image |
| `gpt-image-2` | OpenAI publishes token prices, not a price per image |
| `gpt-image-2-6-sunburst` | OpenAI publishes token prices, not a price per image |
| `veo-3.1` | Google Cloud lists Veo 3.1 per "count" with and without audio; the unit could not be matched |
| `gemini-3-8-flash-tts` | Google prices TTS per token, not per 1K characters |
| `deepseek-v4.1-flash` | snapshot 1017 is retired on DeepSeek's price list |
| `deepseek-v4.1-flash-abliterated` | modified (abliterated) model, not sold by its maker |
| `deepseek-v4.1-flash-fast` | based on snapshot 1017, retired on DeepSeek's price list |
| `glm-5.4-abliterated` | modified (abliterated) model, not sold by its maker |
| `glm-5.3-abliterated` | modified (abliterated) model, not sold by its maker |
| `glm-5.3-flash-abliterated` | modified (abliterated) model, not sold by its maker |
| `qwen4-35b-abliterated` | modified (abliterated) model, not sold by its maker |
| `kimi-k3.1-pro-abliterated` | modified (abliterated) model, not sold by its maker |
| `minimax-h3-image` | MiniMax publishes token prices and illustrative per-image estimates only |
| `minimax-h3` | MiniMax lists 2K/768P, not 1080p/720p |
| `minimax-h3-hyper` | not listed by MiniMax |
| `mistral-medium-free` | model version not identifiable on Mistral's price list |
| `muse-image-2` | no official Meta API price found |
| `muse-image` | no official Meta API price found |
| `muse-video-2` | no official Meta API price found |
| `seedance-2.6` | BytePlus prices Seedance per token |
| `seedance-2.6-flash` | BytePlus prices Seedance per token |
| `seedance-2.5` | BytePlus prices Seedance per token |
| `seedance-2.0-mini-turbo` | BytePlus prices Seedance per token |
| `suno-v6` | Suno sells consumer plans, no API price |
| `lfm3-1.7b` | Liquid AI offers open weights, no hosted API price |
| `d1.3-ultra` | Liquid AI offers open weights, no hosted API price |
| `ace-step-15` | open model, no official API price |
| `krea-3` | no per-image price for Krea 3 on krea.ai |
| `p-image-2` | Pruna lists only a "from" price without size tier |
| `magi-2` | no public price from Sand.ai |
| `drex-max-v2.5` | no public price from Nace AI |
| `subq-savant-1.5` | Subquadratic sells subscriptions, no per-token list price |

## Direct links

`/claude-opus-5.6` or `?model=claude-opus-5.6` opens that model's card. `?yozuv=cyr` opens the page in Cyrillic. `#/kabinet/kalitlar` (and `sinov`, `tariflar`, `hujjatlar`, `toldirish`, `sozlamalar`) opens a dashboard view.

## Demo dashboard notes

- API keys are generated in the browser as `rsd-` plus 40 random characters. The full key is shown once. Only the masked form (`rsd-…last4`) and a SHA-256 hash are stored.
- The playground lists the text models. Replies are canned and streamed word by word. Tokens are estimated at about 4 characters per token. The cost is deducted from the demo balance and logged as a request; when the balance is too low, the request is logged with status 402.
- Top-up packages carry a bonus: +5% from 200 000 so'm, +10% from 500 000, +15% from 1 000 000. "To'lovni tasdiqlash (demo)" credits the demo balance immediately.

## Credits

- Company logos: [Lobe Icons](https://github.com/lobehub/lobe-icons), MIT licence. Logos and model names belong to their owners.
- 3D runtime: [three.js](https://threejs.org), MIT licence (notice kept in `gate.js`).
- Font: [Geist](https://fonts.google.com/specimen/Geist) via Google Fonts, SIL Open Font Licence.
