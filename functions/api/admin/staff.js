import { requireAdmin, unauthorized } from '../admin-auth.js';
export async function onRequestPost({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const b=await request.json(); if(!b.id||!b.role) return Response.json({error:'id and role required'},{status:400});
  if(!['manager','staff','admin'].includes(b.role)) return Response.json({error:'invalid role'},{status:400});
  await env.DB.prepare("INSERT INTO users(id,full_name,role,active) VALUES(?,?,?,1) ON CONFLICT(id) DO UPDATE SET full_name=excluded.full_name,role=excluded.role,active=1").bind(Number(b.id),b.name||`Telegram ${b.id}`,b.role).run(); return Response.json({ok:true});
}
export async function onRequestPatch({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const b=await request.json();
  if (!b.id) return Response.json({error:'id required'},{status:400});
  if (b.role && !['manager','staff','admin'].includes(b.role)) return Response.json({error:'invalid role'},{status:400});
  if (b.role || b.name !== undefined) {
    await env.DB.prepare('UPDATE users SET full_name=COALESCE(?,full_name), role=COALESCE(?,role) WHERE id=?').bind(b.name || null,b.role || null,Number(b.id)).run();
  } else if (b.active !== undefined) {
    await env.DB.prepare('UPDATE users SET active=? WHERE id=?').bind(b.active?1:0,Number(b.id)).run();
  }
  return Response.json({ok:true});
}
export async function onRequestDelete({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const id=Number(new URL(request.url).searchParams.get('id')); if(!id) return Response.json({error:'id required'},{status:400});
  await env.DB.prepare('UPDATE users SET active=0 WHERE id=?').bind(id).run(); return Response.json({ok:true});
}
