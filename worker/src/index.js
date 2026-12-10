import { handleContact } from './contact.js';

// Local dev only: the CRA dev server (localhost:3000) calls wrangler dev (localhost:8787) cross-origin.
// DEV_ALLOWED_ORIGIN is set in .dev.vars and never in production, where the form is same-origin.
function withDevCors(response, request, env) {
  const origin = request.headers.get('Origin');
  if (!env.DEV_ALLOWED_ORIGIN || origin !== env.DEV_ALLOWED_ORIGIN) return response;
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');
  headers.set('Vary', 'Origin');
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/api/contact' && pathname !== '/api/contact/') {
      return new Response('Not found', { status: 404 });
    }
    if (request.method === 'OPTIONS' && env.DEV_ALLOWED_ORIGIN) {
      return withDevCors(new Response(null, { status: 204 }), request, env);
    }
    return withDevCors(await handleContact(request, env), request, env);
  },
};
