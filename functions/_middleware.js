export async function onRequest(context){if(context.request.url.includes('/api/admin/')&&!context.request.url.includes('/api/admin/dashboard'))return context.next();return context.next()}
