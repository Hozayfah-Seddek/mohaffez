# Deployment Guide

## Cloudflare Pages Build Settings
- **Root directory:** `website`
- **Framework preset:** `Astro`
- **Build command:** `npm run build`
- **Build output directory:** `dist`

Cloudflare Pages automatically deploys `website/functions/api/` alongside the static output.

## Required Environment Variables
Configure these in **Cloudflare Pages → Settings → Variables and Secrets** (see `.env.example`):

| Variable | Type | Description |
|---|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | Plaintext | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Secret | Cloudflare Turnstile verification secret |
| `TELEGRAM_BOT_TOKEN` | Secret | Telegram bot token |
| `TELEGRAM_WEBHOOK_SECRET` | Secret | Secret token verified via `X-Telegram-Bot-Api-Secret-Token` |
| `TELEGRAM_CHAT_ID` | Plaintext | Target Telegram chat ID for review moderation |
| `ALLOWED_TG_IDS` | Secret | Comma-separated authorized Telegram user IDs |
| `GITHUB_TOKEN` | Secret | Fine-grained GitHub PAT (`Contents: Read & Write` on this repo) |
| `GITHUB_REPO` | Plaintext | `<owner>/<repo>` |
| `GITHUB_BRANCH` | Plaintext | Target branch (default `main`) |

## Register Telegram Webhook
Run once after deployment:
```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -d "url=https://<your-domain>/api/telegram-webhook" \
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```
