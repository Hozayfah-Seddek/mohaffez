interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
  ALLOWED_TG_IDS: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH?: string;
}

interface TgUpdate {
  message?: {
    chat: { id: number };
    from?: { id: number };
    text?: string;
  };
  callback_query?: {
    id: string;
    from: { id: number };
    data?: string;
    message?: { chat: { id: number }; message_id: number; text?: string };
  };
}

function isAllowed(userId: number | undefined, env: Env): boolean {
  if (!userId || !env.ALLOWED_TG_IDS) return false;
  const allowed = env.ALLOWED_TG_IDS.split(',').map((s) => s.trim());
  return allowed.includes(String(userId));
}

async function tgCall(env: Env, method: string, payload: Record<string, unknown>) {
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCodePoint(b);
  return btoa(bin);
}

function fromBase64Utf8(b64: string): string {
  const bin = atob(b64.replaceAll(/\s+/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.codePointAt(0) ?? 0);
  return new TextDecoder().decode(bytes);
}

function parseHeaderField(header: string, key: string, fallback: string): string {
  const prefix = `${key}:`;
  const line = header.split('\n').find((l) => l.startsWith(prefix));
  return line ? line.slice(prefix.length).trim() || fallback : fallback;
}

async function commitFile(env: Env, path: string, content: string, commitMsg: string, sha?: string) {
  const branch = env.GITHUB_BRANCH || 'main';
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'mohaffez-telegram-cms',
    },
    body: JSON.stringify({
      message: commitMsg,
      content: toBase64Utf8(content),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) throw new Error(`GitHub commit failed: ${res.status}`);
}

async function getFile(env: Env, path: string): Promise<{ text: string; sha: string }> {
  const branch = env.GITHUB_BRANCH || 'main';
  const res = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}?ref=${branch}`,
    {
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'mohaffez-telegram-cms',
      },
    },
  );
  if (!res.ok) throw new Error(`GitHub fetch failed: ${res.status}`);
  const data = (await res.json()) as { content: string; sha: string };
  return { text: fromBase64Utf8(data.content), sha: data.sha };
}

async function handleArticleCommand(env: Env, chatId: number, text: string): Promise<void> {
  const lines = text.slice('/article'.length).trim().split('\n');
  const title = (lines.shift() || '').trim();
  const body = lines.join('\n').trim();
  if (!title || !body) {
    await tgCall(env, 'sendMessage', {
      chat_id: chatId,
      text: 'الصيغة:\n/article\nعنوان المقال\n\nنص المقال هنا...',
    });
    return;
  }

  const preview = [
    '📰 ARTICLE_DRAFT',
    `title: ${title}`,
    `date: ${new Date().toISOString().slice(0, 10)}`,
    '---',
    body,
  ].join('\n');

  await tgCall(env, 'sendMessage', {
    chat_id: chatId,
    text: preview,
    reply_markup: {
      inline_keyboard: [[
        { text: '✅ نشر المقال', callback_data: 'publish_article' },
        { text: '❌ إلغاء', callback_data: 'cancel_draft' },
      ]],
    },
  });
}

async function handleApproveReview(
  env: Env,
  chatId: number,
  msgId: number,
  cbId: string,
  raw: string,
): Promise<void> {
  const [header, ...rest] = raw.split('\n---\n');
  const message = rest.join('\n---\n').trim();
  const name = parseHeaderField(header, 'name', 'زائر');
  const kind = parseHeaderField(header, 'kind', 'review');
  const date = parseHeaderField(header, 'date', new Date().toISOString().slice(0, 10));

  const { text, sha } = await getFile(env, 'src/data/reviews.json');
  const list = JSON.parse(text) as Array<Record<string, string>>;
  list.unshift({ name, kind, date, message });
  await commitFile(
    env,
    'src/data/reviews.json',
    `${JSON.stringify(list, null, 2)}\n`,
    `chore: approve review from ${name}`,
    sha,
  );

  await tgCall(env, 'editMessageText', { chat_id: chatId, message_id: msgId, text: `${raw}\n\n✅ تم النشر على الموقع` });
  await tgCall(env, 'answerCallbackQuery', { callback_query_id: cbId, text: 'تم النشر!' });
}

async function handlePublishArticle(
  env: Env,
  chatId: number,
  msgId: number,
  cbId: string,
  raw: string,
): Promise<void> {
  const [header, ...rest] = raw.split('\n---\n');
  const body = rest.join('\n---\n').trim();
  const title = parseHeaderField(header, 'title', 'مقال جديد');
  const date = parseHeaderField(header, 'date', new Date().toISOString().slice(0, 10));
  const slugKey = `${date}-${Date.now().toString(36).slice(-4)}`;
  const safeTitle = title.replaceAll('"', String.raw`\"`);
  const md = `---\ntitle: "${safeTitle}"\nlang: "ar"\nslugKey: "${slugKey}"\ndate: "${date}"\norder: 0\n---\n\n${body}\n`;

  await commitFile(env, `src/content/articles/ar/${slugKey}.md`, md, `feat(articles): publish ${title}`);
  await tgCall(env, 'editMessageText', { chat_id: chatId, message_id: msgId, text: `${raw}\n\n✅ تم نشر المقال على الموقع` });
  await tgCall(env, 'answerCallbackQuery', { callback_query_id: cbId, text: 'تم نشر المقال!' });
}

async function handleCallback(env: Env, cb: NonNullable<TgUpdate['callback_query']>): Promise<void> {
  if (!cb.message?.text || !isAllowed(cb.from.id, env)) return;
  const { id: chatId } = cb.message.chat;
  const { message_id: msgId, text: raw } = cb.message;

  if (cb.data === 'reject_review' || cb.data === 'cancel_draft') {
    await tgCall(env, 'editMessageText', { chat_id: chatId, message_id: msgId, text: `${raw}\n\n❌ تم الإلغاء` });
    await tgCall(env, 'answerCallbackQuery', { callback_query_id: cb.id });
  } else if (cb.data === 'approve_review') {
    await handleApproveReview(env, chatId, msgId, cb.id, raw);
  } else if (cb.data === 'publish_article') {
    await handlePublishArticle(env, chatId, msgId, cb.id, raw);
  }
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;

  // Reject spoofed webhook calls when TELEGRAM_WEBHOOK_SECRET is configured
  if (env.TELEGRAM_WEBHOOK_SECRET) {
    const headerSecret = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
    if (headerSecret !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response('Unauthorized', { status: 401 });
    }
  }

  const update = (await request.json().catch(() => null)) as TgUpdate | null;
  if (!update) return new Response('ok');

  if (update.message?.text?.startsWith('/article') && isAllowed(update.message.from?.id, env)) {
    await handleArticleCommand(env, update.message.chat.id, update.message.text);
  } else if (update.callback_query) {
    await handleCallback(env, update.callback_query);
  }

  return new Response('ok');
};
