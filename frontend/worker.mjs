export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (!env.BACKEND_ORIGIN) {
        return new Response('BACKEND_ORIGIN is not configured', { status: 500 });
      }

      const upstream = new URL(url.pathname + url.search, env.BACKEND_ORIGIN);
      const headers = new Headers(request.headers);
      headers.set('x-forwarded-host', url.host);

      const init = {
        method: request.method,
        headers,
        redirect: 'manual',
      };

      if (!['GET', 'HEAD'].includes(request.method.toUpperCase())) {
        init.body = request.body;
      }

      return fetch(new Request(upstream.toString(), init));
    }

    return env.ASSETS.fetch(request);
  },
};
