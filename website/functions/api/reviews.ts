interface KVNamespace {
  get<T = string>(key: string, type?: 'text' | 'json'): Promise<T | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  REVIEWS_KV?: KVNamespace;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface ReviewEntry {
  id: string;
  name: string;
  kind: string;
  date: string;
  message: string;
}

interface ReviewPayload {
  name?: string;
  kind?: string;
  message?: string;
  'cf-turnstile-response'?: string;
}

const KV_KEY = 'reviews_list';

export const onRequestGet = async (context: { env: Env }): Promise<Response> => {
  if (!context.env.REVIEWS_KV) {
    return Response.json([]);
  }
  const list = (await context.env.REVIEWS_KV.get<ReviewEntry[]>(KV_KEY, 'json')) || [];
  return Response.json(list, {
    headers: { 'Cache-Control': 'no-store' },
  });
};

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

  if (!env.REVIEWS_KV) {
    return Response.json({ error: 'REVIEWS_KV binding not configured' }, { status: 503 });
  }

  const entry: ReviewEntry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    kind,
    date: new Date().toISOString().slice(0, 10),
    message,
  };

  const list = (await env.REVIEWS_KV.get<ReviewEntry[]>(KV_KEY, 'json')) || [];
  list.unshift(entry);
  await env.REVIEWS_KV.put(KV_KEY, JSON.stringify(list));

  // Notify Telegram group with 1-tap delete button
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = [
      '✅ رأي جديد نُشر على الموقع',
      `name: ${entry.name}`,
      `kind: ${entry.kind}`,
      `date: ${entry.date}`,
      '---',
      entry.message,
    ].join('\n');

    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        reply_markup: {
          inline_keyboard: [[{ text: '🗑️ حذف من الموقع', callback_data: `delete_review:${entry.id}` }]],
        },
      }),
    }).catch(() => {});
  }

  return Response.json({ ok: true, review: entry });
};
