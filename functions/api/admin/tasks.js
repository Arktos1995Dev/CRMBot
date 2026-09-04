import { requireAdmin, unauthorized } from '../admin-auth.js';
export async function onRequestPost({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const b=await request.json(); if(!b.text||!b.due_at) return Response.json({error:'text and due_at required'},{status:400});
  await env.DB.prepare('INSERT INTO tasks(text,assignee_id,due_at,status) VALUES(?,?,?,?)').bind(b.text,b.assignee_id?Number(b.assignee_id):null,b.due_at,b.status||'new').run(); return Response.json({ok:true});
}
export async function onRequestPatch({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const b=await request.json();
  if (!['new','in_progress','done'].includes(b.status)) return Response.json({error:'invalid status'},{status:400});
  await env.DB.prepare('UPDATE tasks SET status=?, done=? WHERE id=?').bind(b.status,b.status==='done'?1:0,Number(b.id)).run(); return Response.json({ok:true});
}
export async function onRequestDelete({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const id=Number(new URL(request.url).searchParams.get('id')); if(!id) return Response.json({error:'id required'},{status:400});
  await env.DB.prepare('DELETE FROM tasks WHERE id=?').bind(id).run(); return Response.json({ok:true});
}
