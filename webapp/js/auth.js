export async function login(login,password){const r=await fetch('/api/auth/login',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({login,password})});return r.ok?await r.json():null}
export async function session(){const r=await fetch('/api/auth/me',{credentials:'include'});return r.ok?(await r.json()).user:null}
export async function logout(){await fetch('/api/auth/logout',{method:'POST',credentials:'include'});location.reload()}
