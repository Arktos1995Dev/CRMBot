export async function onRequestGet({ request, env }) {
  if (!await requireAdmin(request, env)) return unauthorized();
  const [clients,requests,tasks,staff]=await Promise.all([
    env.DB.prepare('SELECT * FROM clients ORDER BY id DESC LIMIT 500').all(),
    env.DB.prepare('SELECT r.*,c.name client FROM requests r JOIN clients c ON c.id=r.client_id ORDER BY r.id DESC LIMIT 500').all(),
    env.DB.prepare('SELECT * FROM tasks ORDER BY done,due_at LIMIT 500').all(),
    env.DB.prepare("SELECT id,full_name,role,active FROM users WHERE role!='client' ORDER BY full_name").all()
  ]);
  return Response.json({clients:clients.results,requests:requests.results,tasks:tasks.results,staff:staff.results});
}
import { requireAdmin, unauthorized } from '../admin-auth.js';
