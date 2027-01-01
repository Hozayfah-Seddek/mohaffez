interface KVNamespace {
  get<T = string>(key: string, type?: 'text' | 'json'): Promise<T | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  REVIEWS_KV?: KVNamespace;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
  ALLOWED_TG_IDS: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH?: string;
}

interface TgEntity {
  type: string;
  offset: number;
  length: number;
  url?: string;
}

interface TgUpdate {
  message?: {
    chat: { id: number };
    from?: { id: number };
    text?: string;
    entities?: TgEntity[];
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

const TEMPLATE_MSG = [
  'انسخ القالب التالي وعدّله ثم أرسله:',
  '',
  '/article',
  'عنوان المقال هنا',
  '',
  '## عنوان فرعي كبير',
  '### عنوان فرعي أصغر',
  '',
  'فقرة عادية فيها **نص عريض** و *نص مائل* و ==نص مميز بالأصفر==.',
  '',
  '> ﴿وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِنْ مُدَّكِرٍ﴾',
  '',
  '- نقطة أولى',
  '- نقطة ثانية',
  '',
  'ملاحظة: يمكنك أيضاً استخدام تنسيق تيليجرام مباشرة (عريض / مائل / تسطير للتمييز / اقتباس) وسيتم تحويله تلقائياً.',
].join('\n');

function wrapEntity(chunk: string, entity: TgEntity): string {
  switch (entity.type) {
    case 'bold': return `**${chunk}**`;
    case 'italic': return `*${chunk}*`;
    case 'underline': return `<mark>${chunk}</mark>`;
    case 'strikethrough': return `~~${chunk}~~`;
    case 'code': return `\`${chunk}\``;
    case 'blockquote': return chunk.split('\n').map((l) => `> ${l}`).join('\n');
    case 'text_link': return entity.url ? `[${chunk}](${entity.url})` : chunk;
    default: return chunk;
  }
}

function formatTelegramText(text: string, entities?: TgEntity[]): string {
  let result = text;
  if (entities && entities.length > 0) {
    const sorted = [...entities]
      .filter((e) => e.type !== 'bot_command')
      .sort((a, b) => b.offset - a.offset);
    for (const ent of sorted) {
      const end = ent.offset + ent.length;
      const chunk = result.slice(ent.offset, end);
      result = result.slice(0, ent.offset) + wrapEntity(chunk, ent) + result.slice(end);
    }
  }
  // Support ==highlighted text== shorthand
  return result.replaceAll(/==([^=\n]+)==/g, '<mark>$1</mark>');
}

async function handleArticleCommand(
  env: Env,
  chatId: number,
  rawText: string,
  entities?: TgEntity[],
): Promise<void> {
  const formatted = formatTelegramText(rawText, entities);
  const withoutCmd = formatted.replace(/^\/article(?:@\S+)?/, '').trim();
  const lines = withoutCmd.split('\n');
  const title = (lines.shift() || '').replaceAll('*', '').trim();
  const body = lines.join('\n').trim();
  if (!title || !body) {
    await tgCall(env, 'sendMessage', {
      chat_id: chatId,
      text: 'أرسل /template لرؤية قالب جاهز للنسخ، أو اكتب:\n/article\nعنوان المقال\n\nنص المقال هنا...',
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

  const { text, sha } = await getFile(env, 'website/src/data/reviews.json');
  const list = JSON.parse(text) as Array<Record<string, string>>;
  list.unshift({ name, kind, date, message });
  await commitFile(
    env,
    'website/src/data/reviews.json',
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

  await commitFile(env, `website/src/content/articles/ar/${slugKey}.md`, md, `feat(articles): publish ${title}`);
  await tgCall(env, 'editMessageText', { chat_id: chatId, message_id: msgId, text: `${raw}\n\n✅ تم نشر المقال على الموقع` });
  await tgCall(env, 'answerCallbackQuery', { callback_query_id: cbId, text: 'تم نشر المقال!' });
}

async function handleDeleteReview(
  env: Env,
  chatId: number,
  msgId: number,
  cbId: string,
  raw: string,
  reviewId: string,
): Promise<void> {
  if (env.REVIEWS_KV) {
    const list = (await env.REVIEWS_KV.get<Array<Record<string, string>>>('reviews_list', 'json')) || [];
    const next = list.filter((item) => item.id !== reviewId);
    if (next.length !== list.length) {
      await env.REVIEWS_KV.put('reviews_list', JSON.stringify(next));
    }
  }
  await tgCall(env, 'editMessageText', { chat_id: chatId, message_id: msgId, text: `${raw}\n\n🗑️ تم الحذف من الموقع` });
  await tgCall(env, 'answerCallbackQuery', { callback_query_id: cbId, text: 'تم الحذف!' });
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
  } else if (cb.data?.startsWith('delete_review:')) {
    await handleDeleteReview(env, chatId, msgId, cb.id, raw, cb.data.slice('delete_review:'.length));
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

  const msg = update.message;
  if (msg?.text && isAllowed(msg.from?.id, env)) {
    if (msg.text.startsWith('/template')) {
      await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, text: TEMPLATE_MSG });
    } else if (msg.text.startsWith('/article')) {
      await handleArticleCommand(env, msg.chat.id, msg.text, msg.entities);
    }
  } else if (update.callback_query) {
    await handleCallback(env, update.callback_query);
  }

  return new Response('ok');
};
