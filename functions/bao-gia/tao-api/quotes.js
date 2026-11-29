// Danh sách báo giá cho trang quản lý (đã qua đăng nhập ở _middleware.js)
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
export async function onRequestGet({ env }) {
  const h = { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (!env.ADMIN_TOKEN) return new Response(JSON.stringify({ ok: false, err: 'no_token' }), { status: 503, headers: h });
  const r = await fetch(ENDPOINT + '?action=list&token=' + encodeURIComponent(env.ADMIN_TOKEN), { redirect: 'follow' });
  const body = await r.text();
  return new Response(body, { status: r.ok ? 200 : 502, headers: h });
}
