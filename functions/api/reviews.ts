interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface ReviewPayload {
  name?: string;
  kind?: string;
  message?: string;
  'cf-turnstile-response'?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;

  let body: ReviewPayload;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const name = (body.name || '').trim().slice(0, 80);
  const kind = body.kind === 'suggestion' ? 'suggestion' : 'review';
  const message = (body.message || '').trim().slice(0, 1000);

  if (!name || !message) {
    return Response.json({ error: 'Name and message are required' }, { status: 400 });
  }

  // Verify Cloudflare Turnstile if configured
  if (env.TURNSTILE_SECRET_KEY) {
    const token = body['cf-turnstile-response'] || '';
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return Response.json({ error: 'Turnstile verification failed' }, { status: 403 });
    }
  }

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return Response.json({ error: 'Telegram moderation not configured' }, { status: 503 });
  }

  // Structured text so telegram-webhook.ts can parse directly on Approve (0 DB)
  const text = [
    '📝 REVIEW_SUBMISSION',
    `name: ${name}`,
    `kind: ${kind}`,
    `date: ${new Date().toISOString().slice(0, 10)}`,
    '---',
    message,
  ].join('\n');

  const tgRes = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ نشر (Approve)', callback_data: 'approve_review' },
          { text: '❌ رفض (Reject)', callback_data: 'reject_review' },
        ]],
      },
    }),
  });

  if (!tgRes.ok) {
    return Response.json({ error: 'Failed to forward review' }, { status: 502 });
  }

  return Response.json({ ok: true });
};
