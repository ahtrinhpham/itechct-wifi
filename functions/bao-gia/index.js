// Xem trước link báo giá khi gửi Zalo / Facebook / Messenger: tiêu đề, mô tả đúng từng báo giá (không chạy JS phía khách).
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOAI = { sk: 'wifi sự kiện', ht: 'hạ tầng CNTT', tb: 'thiết bị' };
function total(q) {
  const it = (q.items || []).filter(x => !x.opt);
  const g = it.reduce((a, x) => a + Math.round((+x.sl || 0) * (+x.dg || 0) * (1 - (+x.ck || 0) / 100)), 0);
  const ck = q.ckt === 'vnd' ? Math.min(g, +q.ckv || 0) : g * (+q.ckv || 0) / 100, f = g ? 1 - ck / g : 1;
  const sub = it.reduce((a, x) => a + Math.round((+x.sl || 0) * Math.round((+x.dg || 0) * (1 - (+x.ck || 0) / 100) * f)), 0);
  const r = q.vat === 0 || q.vat === '0' ? 0 : (+q.vat || 10);
  return sub + Math.round(sub * r / 100);
}
export async function onRequestGet({ request, next }) {
  const res = await next();
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !/^[A-Za-z0-9]{6,40}$/.test(id) || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  let q = null;
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 4000);
    const r = await fetch(ENDPOINT + '?action=get&id=' + id, { redirect: 'follow', signal: ac.signal });
    clearTimeout(tm); const j = await r.json(); if (j && j.ok) q = j.q;
  } catch (e) {}
  if (!q) return res;
  const kh = q.kh || {}, sk = q.sk || {}, tot = total(q);
  const title = 'Báo giá ' + (q.so || '') + (kh.dv || kh.ten ? ' – ' + (kh.dv || kh.ten) : '') + ' | ITECHCT';
  const desc = (sk.ten ? sk.ten + ' · ' : 'Báo giá ' + (LOAI[q.loai] || 'thiết bị') + ' · ') + 'Tổng ' + tot.toLocaleString('vi-VN') + ' đ' + (+q.vat ? ' (gồm VAT ' + q.vat + '%)' : '') + ' · Xem, ký xác nhận, tải PDF';
  const meta = `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta name="description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="ITECHCT"><meta property="og:image" content="https://itechct-wifi.pages.dev/img/logo-itechct.png">`;
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('head', { element(el) { el.append(meta, { html: true }); } })
    .transform(res);
}
