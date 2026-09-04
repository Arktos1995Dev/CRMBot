export async function onRequestGet({ request, env }) {
  const initData = request.headers.get('X-Telegram-Init-Data') || '';
  if (!initData) return Response.json({error:'Telegram authorization required'}, {status:401});
  const [clients, requests, tasks] = await Promise.all([
    env.DB.prepare('SELECT id,name,phone,note FROM clients ORDER BY id DESC LIMIT 100').all(),
    env.DB.prepare('SELECT r.id,r.title,r.status,r.amount,c.name client FROM requests r JOIN clients c ON c.id=r.client_id ORDER BY r.id DESC LIMIT 100').all(),
    env.DB.prepare('SELECT id,text,due_at,done FROM tasks ORDER BY done,due_at LIMIT 100').all()
  ]);
  return Response.json({clients:clients.results,requests:requests.results,tasks:tasks.results});
}
