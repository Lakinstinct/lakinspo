// Lakinspo edge worker: static assets, plus a same-origin proxy for X video clips.
const VIDEO_HOST = /^https:\/\/video\.twimg\.com\/[A-Za-z0-9._~\/%-]+\.mp4(\?[A-Za-z0-9=&._%-]*)?$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/video') {
      const target = url.searchParams.get('u');
      if (!target || !VIDEO_HOST.test(target)) {
        return new Response('bad request', { status: 400, headers: { 'content-type': 'text/plain' } });
      }
      const range = request.headers.get('Range');
      const upstream = await fetch(target, {
        headers: range ? { Range: range } : {},
        cf: { cacheEverything: true, cacheTtl: 86400 }
      });
      const headers = new Headers();
      for (const key of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
        const value = upstream.headers.get(key);
        if (value) headers.set(key, value);
      }
      if (!headers.has('content-type')) headers.set('content-type', 'video/mp4');
      headers.set('accept-ranges', 'bytes');
      headers.set('cache-control', 'public, max-age=86400');
      headers.set('access-control-allow-origin', '*');
      return new Response(upstream.body, { status: upstream.status, headers });
    }

    if (url.pathname === '/api/tweet') {
      const id = url.searchParams.get('id') || '';
      if (!/^\d{1,25}$/.test(id)) return new Response('bad request', { status: 400 });
      const upstream = await fetch('https://api.fxtwitter.com/status/' + id, {
        headers: { accept: 'application/json' },
        cf: { cacheEverything: true, cacheTtl: 604800 }
      });
      if (!upstream.ok) return new Response('upstream ' + upstream.status, { status: 502 });
      const data = await upstream.json();
      const media = (data && data.tweet && data.tweet.media && data.tweet.media.all) || [];
      let best = null;
      for (const item of media) {
        if (!item || item.type !== 'video' || !Array.isArray(item.formats)) continue;
        for (const f of item.formats) {
          if (f.container !== 'mp4' || !f.url) continue;
          const br = f.bitrate || 0;
          if (!best || (br > best.bitrate && br <= 2000000) || (best.bitrate > 2000000 && br < best.bitrate)) {
            best = { url: f.url, bitrate: br };
          }
        }
        if (best) break;
      }
      return new Response(JSON.stringify(best ? { url: best.url } : { url: null }), {
        headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' }
      });
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status === 404 && url.pathname.startsWith('/assets/')) {
      return new Response('not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    }
    return asset;
  }
};
