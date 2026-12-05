const forum = 'https://forum.roboxhub.ai/';
const oldProjectLists = new Set(['/projects', '/projects/', '/projects/index.html', '/projects/browse', '/projects/browse.html', '/projects/browse/']);

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (oldProjectLists.has(url.pathname)) return Response.redirect(forum, 301);
    if (url.pathname === '/wiki/orbbec-gemini-2-quickstart.html' || url.pathname === '/wiki/orbbec-gemini-2-quickstart') {
      url.pathname = '/wiki/orbbec-gemini-2-quickstart/';
      return Response.redirect(url, 301);
    }
    if (url.pathname === '/en/wiki' || url.pathname.startsWith('/en/wiki/')) {
      url.pathname = url.pathname.slice('/en'.length);
      return Response.redirect(url, 301);
    }
    return new Response('Not found', { status: 404 });
  },
};
