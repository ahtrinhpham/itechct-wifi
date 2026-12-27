// Bảo vệ trang lập báo giá (/bao-gia/tao...) bằng đăng nhập.
// Mật khẩu đặt trong Cloudflare Pages > Settings > Variables and Secrets:
//   ADMIN_USER (tên đăng nhập), ADMIN_PASS (mật khẩu, chọn Encrypt)
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const PROTECT = ['/bao-gia/tao', '/ve-so-do', '/ban-giao', '/quan-ly'];
  if (!PROTECT.some(x => url.pathname.startsWith(x))) return next();
  const user = env.ADMIN_USER || 'itechct', pass = env.ADMIN_PASS;
  if (!pass) return new Response('Trang nội bộ: chưa cấu hình mật khẩu (ADMIN_PASS).', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const h = request.headers.get('Authorization') || '';
  if (h.startsWith('Basic ')) {
    let dec = '';
    try { dec = atob(h.slice(6)); } catch (e) {}
    const i = dec.indexOf(':');
    if (i > 0 && safeEq(dec.slice(0, i), user) && safeEq(dec.slice(i + 1), pass)) {
      const res = await next();
      const r = new Response(res.body, res);
      r.headers.set('Cache-Control', 'no-store');
      r.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return r;
    }
  }
  return new Response('Cần đăng nhập để vào công cụ nội bộ ITECHCT.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="ITECHCT - Noi bo", charset="UTF-8"', 'content-type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
function safeEq(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
