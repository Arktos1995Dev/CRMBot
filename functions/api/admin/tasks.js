export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json(); if(!b.text||!b.due_at) return Response.json({error:'text and due_at required'},{status:400});
  await env.DB.prepare('INSERT INTO tasks(text,assignee_id,due_at) VALUES(?,?,?)').bind(b.text,b.assignee_id?Number(b.assignee_id):null,b.due_at).run(); return Response.json({ok:true});
}
export async function onRequestPatch({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json(); await env.DB.prepare('UPDATE tasks SET done=? WHERE id=?').bind(b.done?1:0,Number(b.id)).run(); return Response.json({ok:true});
}
export async function onRequestDelete({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const id=Number(new URL(request.url).searchParams.get('id')); if(!id) return Response.json({error:'id required'},{status:400});
  await env.DB.prepare('DELETE FROM tasks WHERE id=?').bind(id).run(); return Response.json({ok:true});
}
