// API hồ sơ dự án cho công cụ vẽ (đã qua đăng nhập ở _middleware.js).
// Chuyển tiếp tới Google Apps Script kèm ADMIN_TOKEN (lưu trong Cloudflare, trình duyệt không thấy).
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
const H = { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const GET_OK = ['pj_list', 'pj_get', 'pj_hist', 'list', 'leads', 'qcost', 'kh_list'], POST_OK = ['pj_save', 'pj_del', 'pj_up', 'pj_docsave', 'qsend', 'pj_mail', 'ks_mail', 'q_inv', 'kh_save', 'q_del', 'lead_del', 'kh_mail', 'kh_reply'];
const err = (e, s) => new Response(JSON.stringify({ ok: false, err: e }), { status: s || 400, headers: H });

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_TOKEN) return err('no_token', 503);
  const u = new URL(request.url), q = new URLSearchParams();
  const action = u.searchParams.get('action');
  if (!GET_OK.includes(action)) return err('action');
  for (const k of ['action', 'id', 'v']) { const v = u.searchParams.get(k); if (v) q.set(k, v); }
  q.set('token', env.ADMIN_TOKEN);
  const r = await fetch(ENDPOINT + '?' + q, { redirect: 'follow' });
  return new Response(await r.text(), { status: r.ok ? 200 : 502, headers: H });
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_TOKEN) return err('no_token', 503);
  const body = new URLSearchParams(await request.text());
  if (!POST_OK.includes(body.get('action'))) return err('action');
  body.set('token', env.ADMIN_TOKEN);
  const r = await fetch(ENDPOINT, { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' }, redirect: 'follow' });
  return new Response(await r.text(), { status: r.ok ? 200 : 502, headers: H });
}
