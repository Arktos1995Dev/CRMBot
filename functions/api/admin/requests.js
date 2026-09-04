export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json();
  if(!b.client_id||!b.title) return Response.json({error:'client_id and title required'},{status:400});
  await env.DB.prepare('INSERT INTO requests(client_id,title,status,amount,assignee_id,due_at) VALUES(?,?,?,?,?,?)').bind(Number(b.client_id),b.title,b.status||'new',Number(b.amount||0),b.assignee_id?Number(b.assignee_id):null,b.due_at||null).run();
  return Response.json({ok:true});
}
export async function onRequestPatch({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json(); await env.DB.prepare('UPDATE requests SET status=? WHERE id=?').bind(b.status,Number(b.id)).run(); return Response.json({ok:true});
}
export async function onRequestDelete({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const id=Number(new URL(request.url).searchParams.get('id')); if(!id) return Response.json({error:'id required'},{status:400});
  await env.DB.prepare('DELETE FROM requests WHERE id=?').bind(id).run(); return Response.json({ok:true});
}
