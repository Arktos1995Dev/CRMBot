async function hmac(key, message) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw', typeof key === 'string' ? new TextEncoder().encode(key) : key,
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message)));
}

function hex(bytes) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }) {
  const raw = (await request.json()).initData || '';
  const params = new URLSearchParams(raw);
  const receivedHash = params.get('hash');
  params.delete('hash');
  const dataCheckString = [...params.entries()].sort().map(([key, value]) => `${key}=${value}`).join('\n');
  const secretKey = await hmac('WebAppData', env.BOT_TOKEN);
  const calculatedHash = hex(await hmac(secretKey, dataCheckString));

  if (!receivedHash || receivedHash !== calculatedHash) {
    return Response.json({ error: 'Invalid Telegram authorization' }, { status: 401 });
  }

  const telegramUser = JSON.parse(params.get('user'));
  await env.DB.prepare(
    'INSERT INTO users(id,username,full_name) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET username=excluded.username,full_name=excluded.full_name'
  ).bind(telegramUser.id, telegramUser.username || '', `${telegramUser.first_name || ''} ${telegramUser.last_name || ''}`.trim()).run();

  const account = await env.DB.prepare('SELECT role,active FROM users WHERE id=?').bind(telegramUser.id).first();
  if (!account?.active) return Response.json({ error: 'Account disabled' }, { status: 403 });

  const sessionId = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO auth_sessions(id,user_id,expires_at) VALUES(?,?,datetime('now','+7 days'))").bind(sessionId, telegramUser.id).run();
  return new Response(JSON.stringify({ user: { id: telegramUser.id, name: telegramUser.first_name, role: account.role } }), { headers: { 'content-type': 'application/json', 'Set-Cookie': `crm_session=${sessionId}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800` } });
}
