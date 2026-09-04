export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_WEB_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_WEB_KEY) return Response.json({error:'Unauthorized'}, {status:401});
  const [clients,requests,tasks,staff]=await Promise.all([
    env.DB.prepare('SELECT * FROM clients ORDER BY id DESC LIMIT 500').all(),
    env.DB.prepare('SELECT r.*,c.name client FROM requests r JOIN clients c ON c.id=r.client_id ORDER BY r.id DESC LIMIT 500').all(),
    env.DB.prepare('SELECT * FROM tasks ORDER BY done,due_at LIMIT 500').all(),
    env.DB.prepare("SELECT id,full_name,role,active FROM users WHERE role!='client' ORDER BY full_name").all()
  ]);
  return Response.json({clients:clients.results,requests:requests.results,tasks:tasks.results,staff:staff.results});
}
