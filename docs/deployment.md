# Deployment & Operations Runbook

## 1. Cloudflare Pages Setup
1. Connect the `mohaffez` GitHub repo in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Build config:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Attach custom domains `mohaffez.com` and `www.mohaffez.com` under **Custom domains**.
   - **DNS note:** Keep all `MX` and `TXT` (SPF, DKIM, DMARC) records untouched so Google Workspace email continues working.
   - Add a 301 Redirect Rule from `www.mohaffez.com/*` to `https://mohaffez.com/$1`.

## 2. Environment Variables (Cloudflare Pages → Settings → Variables and Secrets)

| Variable | Type | Purpose |
|---|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | Plaintext | Cloudflare Turnstile public site key |
| `TURNSTILE_SECRET_KEY` | Secret | Cloudflare Turnstile server verification key |
| `TELEGRAM_BOT_TOKEN` | Secret | Bot token from `@BotFather` |
| `TELEGRAM_WEBHOOK_SECRET` | Secret | Random hex string (`openssl rand -hex 24`) to reject spoofed webhook calls |
| `TELEGRAM_CHAT_ID` | Plaintext | Private Telegram group or DM chat ID |
| `ALLOWED_TG_IDS` | Secret | Comma-separated Telegram numeric user IDs authorized to approve/publish |
| `GITHUB_TOKEN` | Secret | Fine-grained GitHub PAT (`Contents: Read & Write` on `mohaffez` repo only) |
| `GITHUB_REPO` | Plaintext | `<owner>/mohaffez` |
| `GITHUB_BRANCH` | Plaintext | `main` |

## 3. Register Telegram Webhook (One-Time)
```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -d "url=https://mohaffez.com/api/telegram-webhook" \
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

## 4. Publishing Articles from Telegram
Send a message to the bot in this format:
```text
/article
عنوان المقال هنا

نص المقال هنا...
```
Tap **`✅ نشر المقال`** on the preview message. The webhook commits `src/content/articles/ar/<date>-<id>.md` to GitHub and Cloudflare Pages rebuilds automatically (~20s).
