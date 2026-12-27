// File PDF báo giá tạo phía máy chủ – dùng khi tải trên điện thoại / trong Zalo, Facebook (trình duyệt trong app chặn tải file tạo bằng JS).
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
export async function onRequestGet({ request }) {
  const u = new URL(request.url), id = u.searchParams.get('id') || '';
  if (!/^[A-Za-z0-9]{6,40}$/.test(id)) return new Response('Thiếu mã báo giá', { status: 400 });
  let j = null;
  try { j = await (await fetch(ENDPOINT + '?action=qpdf&id=' + id, { redirect: 'follow' })).json(); } catch (e) {}
  if (!j || !j.ok || !j.b64) return new Response('Không tạo được PDF, vui lòng thử lại sau.', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const bin = atob(j.b64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const name = String(j.name || 'Bao-gia.pdf').replace(/[^\w.-]/g, '');
  return new Response(bytes, { headers: { 'content-type': 'application/pdf', 'content-disposition': (u.searchParams.get('dl') ? 'attachment' : 'inline') + '; filename="' + name + '"', 'cache-control': 'no-store' } });
}
