export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return Response.json({ status: 'ok' });
    }

    return Response.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
