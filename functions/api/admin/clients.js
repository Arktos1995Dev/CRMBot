export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json(); if(!b.name) return Response.json({error:'Name required'},{status:400});
  await env.DB.prepare('INSERT INTO clients(name,phone,note) VALUES(?,?,?)').bind(b.name,b.phone||'',b.note||'').run();
  return Response.json({ok:true});
}
export async function onRequestDelete({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const id=Number(new URL(request.url).searchParams.get('id')); if(!id) return Response.json({error:'id required'},{status:400});
  await env.DB.prepare('DELETE FROM clients WHERE id=?').bind(id).run(); return Response.json({ok:true});
}
export async function onRequestPatch({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const b=await request.json(); if(!b.id||!b.name) return Response.json({error:'id and name required'},{status:400});
  await env.DB.prepare('UPDATE clients SET name=?,phone=?,note=? WHERE id=?').bind(b.name,b.phone||'',b.note||'',Number(b.id)).run(); return Response.json({ok:true});
}
