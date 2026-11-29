/**
 * Form "Yêu cầu báo giá" – Wifi sự kiện ITECHCT
 * Nhận dữ liệu từ itechct-wifi.pages.dev -> lưu Google Sheet + gửi email.
 * Deploy: Web app | Execute as: Me | Who has access: Anyone
 */
const NOTIFY_EMAIL = 'itechct@gmail.com';
const FIELDS = ['ten', 'sdt', 'ngay', 'diadiem', 'noidung', 'setup', 'bangiao', 'ketthuc', 'sokhach', 'dientich', 'livestream', 'ip', 'tructai', 'ghichu'];
const HEADERS = ['Thời gian gửi', 'Tên / đơn vị', 'Số điện thoại', 'Ngày sự kiện', 'Địa điểm', 'Nội dung sự kiện', 'Bắt đầu setup', 'Bàn giao', 'Kết thúc – thu hồi', 'Số khách', 'Diện tích (m²)', 'Livestream', 'Loại IP', 'Kỹ thuật trực', 'Ghi chú'];

function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  let ss;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Yêu cầu báo giá wifi sự kiện – ITECHCT');
    props.setProperty('SHEET_ID', ss.getId());
  }
  const sh = ss.getSheets()[0];
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  else if (sh.getRange(1, 1, 1, HEADERS.length).getValues()[0].join('|') !== HEADERS.join('|')) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  return { ss: ss, sh: sh };
}

function fmt_(v) {
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/);
  if (!m) return String(v);
  return (m[4] ? m[4] + ':' + m[5] + ' ' : '') + m[3] + '/' + m[2] + '/' + m[1];
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return ContentService.createTextOutput('ok'); // bẫy spam
  if (p.action === 'confirm') return confirm_(p);
  if (p.action === 'create') return logQuote_(p);
  if (p.action === 'save') return saveQuote_(p);
  const t = getSheet_();
  const vals = FIELDS.map(k => fmt_(String(p[k] || '').slice(0, 1000)));
  const row = [new Date()].concat(vals);
  t.sh.appendRow(row);
  const body = HEADERS.slice(1).map((h, i) => h + ': ' + (vals[i] || '-')).join('\n')
    + '\n\nXem tất cả yêu cầu: ' + t.ss.getUrl();
  MailApp.sendEmail(NOTIFY_EMAIL, 'Yêu cầu báo giá wifi sự kiện - ' + (p.ten || ''), body);
  return ContentService.createTextOutput('ok');
}

/** Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền và tạo Sheet. */
function setup() {
  const t = getSheet_();
  MailApp.sendEmail(NOTIFY_EMAIL, 'ITECHCT form báo giá đã kết nối', 'Sheet: ' + t.ss.getUrl());
}

/* ===== Xác nhận báo giá online ===== */
function b64d_(s) {
  s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return JSON.parse(Utilities.newBlob(Utilities.base64Decode(s)).getDataAsString('UTF-8'));
}
function vnd_(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ'; }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function confirm_(p) {
  let q, rec = null;
  if (p.id) { rec = findQuote_(p.id); if (!rec) return ContentService.createTextOutput('bad'); q = JSON.parse(rec.row[COL.json - 1]); }
  else { try { q = b64d_(p.q); } catch (err) { return ContentService.createTextOutput('bad'); } }
  const ss = getSheet_().ss;
  let sh = ss.getSheetByName('XacNhanBaoGia');
  if (!sh) { sh = ss.insertSheet('XacNhanBaoGia'); sh.appendRow(['Thời gian', 'Số báo giá', 'Khách hàng', 'Sự kiện', 'Tổng (đ)', 'Người ký', 'Chức vụ', 'Email', 'Link báo giá', 'HĐ – Tên công ty', 'HĐ – MST', 'HĐ – Địa chỉ', 'HĐ – Email']); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < 13) sh.getRange(1, 10, 1, 4).setValues([['HĐ – Tên công ty', 'HĐ – MST', 'HĐ – Địa chỉ', 'HĐ – Email']]);
  let sub = 0; (q.items || []).forEach(function (it) { sub += (+it.sl || 0) * (+it.dg || 0); });
  q.vat = 10; const vat = Math.round(sub * 10 / 100), total = sub + vat;
  const link = rec ? SITE + '/bao-gia/?id=' + p.id : SITE + '/bao-gia/?q=' + p.q;
  const ver = rec ? rec.row[COL.ver - 1] : '';
  sh.appendRow([new Date(), q.so + (ver > 1 ? ' (bản ' + ver + ')' : ''), (q.kh || {}).dv, (q.sk || {}).ten, total, p.ten, p.cv, p.email, link, p.hd_ten || '', p.hd_mst || '', p.hd_dc || '', p.hd_email || '']);
  if (rec) { rec.sh.getRange(rec.r, COL.st).setValue('Đã ký – bản ' + ver + ' – ' + p.ten); rec.sh.getRange(rec.r, COL.cver).setValue(ver); rec.sh.getRange(rec.r, COL.cinfo).setValue(JSON.stringify({ ten: p.ten, cv: p.cv, at: p.at, sig: String(p.sig || '').slice(0, 45000) })); }

  const rows = (q.items || []).map(function (it, i) {
    return '<tr><td>' + (i + 1) + '</td><td>' + esc_(it.ten) + '</td><td style="text-align:right">' + esc_(it.sl) + ' ' + esc_(it.dvt) + '</td><td style="text-align:right">' + vnd_(it.dg) + '</td><td style="text-align:right">' + vnd_((+it.sl || 0) * (+it.dg || 0)) + '</td></tr>';
  }).join('');
  const html = '<div style="font-family:Arial,sans-serif;color:#0D2240">'
    + '<h2 style="margin:0 0 8px">Xác nhận báo giá ' + esc_(q.so) + (ver > 1 ? ' (bản cập nhật ' + ver + ')' : '') + '</h2>'
    + '<p><b>' + esc_((q.kh || {}).dv) + '</b> đã ký xác nhận báo giá dịch vụ wifi sự kiện của CÔNG TY TNHH CÔNG NGHỆ ITECHCT.</p>'
    + '<p>Sự kiện: <b>' + esc_((q.sk || {}).ten) + '</b>' + ((q.sk || {}).dd ? ' – ' + esc_(q.sk.dd) : '') + '</p>'
    + '<table cellpadding="6" style="border-collapse:collapse;font-size:14px" border="1"><tr style="background:#0D2240;color:#fff"><th>STT</th><th>Hạng mục</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>' + rows
    + '<tr><td colspan="4" style="text-align:right">Cộng</td><td style="text-align:right">' + vnd_(sub) + '</td></tr>'
    + '<tr><td colspan="4" style="text-align:right">VAT ' + (+q.vat || 0) + '%</td><td style="text-align:right">' + vnd_(vat) + '</td></tr>'
    + '<tr><td colspan="4" style="text-align:right"><b>TỔNG CỘNG</b></td><td style="text-align:right"><b>' + vnd_(total) + '</b></td></tr></table>'
    + '<p style="background:#F3F7FE;padding:8px 10px"><b>Thông tin xuất hóa đơn VAT</b><br>Tên công ty: ' + esc_(p.hd_ten || (q.kh || {}).dv) + '<br>MST: ' + esc_(p.hd_mst || (q.kh || {}).mst || '-') + '<br>Địa chỉ: ' + esc_(p.hd_dc || (q.kh || {}).dc || '-') + (p.hd_email ? '<br>Email nhận HĐ: ' + esc_(p.hd_email) : '') + '</p>'
    + '<p>Người xác nhận: <b>' + esc_(p.ten) + '</b>' + (p.cv ? ' – ' + esc_(p.cv) : '') + '<br>Thời gian: ' + esc_(p.at) + '</p>'
    + '<p>Chữ ký:<br><img src="cid:sig" style="max-width:260px;border:1px solid #C3D3EA"></p>'
    + '<p><a href="' + link + '">Xem lại báo giá</a></p>'
    + '<p style="color:#5A6A82;font-size:13px">Bước tiếp theo: đặt cọc 50% theo điều khoản báo giá. Liên hệ ITECHCT: 0939 78 78 70 – itechct@gmail.com</p></div>';
  let blob = null;
  try { blob = Utilities.newBlob(Utilities.base64Decode(String(p.sig).split(',')[1]), 'image/png', 'chu-ky.png'); } catch (err) {}
  const opt = { htmlBody: html, name: 'ITECHCT', inlineImages: blob ? { sig: blob } : {} };
  MailApp.sendEmail(NOTIFY_EMAIL, '[ĐÃ XÁC NHẬN] Báo giá ' + q.so + ' – ' + ((q.kh || {}).dv || ''), 'Khách đã xác nhận báo giá ' + q.so, opt);
  const to = String(p.email || '').trim();
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    MailApp.sendEmail(to, 'Xác nhận báo giá ' + q.so + ' – ITECHCT', 'Quý khách đã xác nhận báo giá ' + q.so, { htmlBody: html, name: 'ITECHCT', replyTo: NOTIFY_EMAIL, inlineImages: blob ? { sig: blob } : {} });
  }
  return ContentService.createTextOutput('ok');
}

/* Lưu danh sách báo giá đã tạo (tab BaoGia) */
function logQuote_(p) {
  const ss = getSheet_().ss;
  let sh = ss.getSheetByName('BaoGia');
  if (!sh) { sh = ss.insertSheet('BaoGia'); sh.appendRow(['Thời gian tạo', 'Số báo giá', 'Khách hàng', 'Sự kiện', 'Tổng (đ)', 'Link gửi khách', 'Link sửa']); sh.setFrozenRows(1); }
  const link = String(p.link || '');
  if (link.indexOf('https://itechct-wifi.pages.dev/bao-gia/?q=') !== 0) return ContentService.createTextOutput('bad');
  sh.appendRow([new Date(), p.so, p.kh, p.sk, +p.total || 0, link, link.replace('/bao-gia/?q=', '/bao-gia/tao.html?q=')]);
  return ContentService.createTextOutput('ok');
}

/* ===== Lưu báo giá trên Sheet: sửa nhanh, khách giữ nguyên link ===== */
const SITE = 'https://itechct-wifi.pages.dev';
const QHEAD = ['Tạo lúc', 'Cập nhật', 'Số báo giá', 'Khách hàng', 'Sự kiện', 'Tổng (đ)', 'Bản', 'Trạng thái', 'Link gửi khách', 'Link sửa', 'id', 'key', 'json', 'Bản đã ký', 'Thông tin ký'];
const COL = { created: 1, upd: 2, so: 3, kh: 4, sk: 5, total: 6, ver: 7, st: 8, link: 9, edit: 10, id: 11, key: 12, json: 13, cver: 14, cinfo: 15 };
function qSheet_() {
  const ss = getSheet_().ss;
  let sh = ss.getSheetByName('QuanLyBaoGia');
  if (!sh) { sh = ss.insertSheet('QuanLyBaoGia', 0); sh.appendRow(QHEAD); sh.setFrozenRows(1); sh.hideColumns(COL.id, 3); }
  return sh;
}
function findQuote_(id) {
  const sh = qSheet_(), n = sh.getLastRow();
  if (n < 2) return null;
  const ids = sh.getRange(2, COL.id, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) {
    return { sh: sh, r: i + 2, row: sh.getRange(i + 2, 1, 1, QHEAD.length).getValues()[0] };
  }
  return null;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sumQ_(q) { let s = 0; (q.items || []).forEach(function (it) { s += (+it.sl || 0) * (+it.dg || 0); }); return s + Math.round(s * 0.1); }

function saveQuote_(p) {
  let q; try { q = JSON.parse(p.data); } catch (err) { return json_({ ok: false, err: 'data' }); }
  if (!q || !q.items) return json_({ ok: false, err: 'data' });
  q.vat = 10;
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const now = new Date(), total = sumQ_(q);
    if (p.id) {
      const rec = findQuote_(p.id);
      if (!rec || String(rec.row[COL.key - 1]) !== String(p.key)) return json_({ ok: false, err: 'key' });
      const ver = (+rec.row[COL.ver - 1] || 1) + 1;
      const st = rec.row[COL.cver - 1] ? 'Đã sửa sau khi ký – chờ ký lại bản ' + ver : 'Đã gửi';
      rec.sh.getRange(rec.r, COL.upd, 1, 7).setValues([[now, q.so, (q.kh || {}).dv, (q.sk || {}).ten, total, ver, st]]);
      rec.sh.getRange(rec.r, COL.json).setValue(JSON.stringify(q));
      return json_({ ok: true, id: p.id, key: p.key, ver: ver });
    }
    const id = Utilities.getUuid().replace(/-/g, '').slice(0, 10), key = Utilities.getUuid().replace(/-/g, '');
    qSheet_().appendRow([now, now, q.so, (q.kh || {}).dv, (q.sk || {}).ten, total, 1, 'Đã gửi', SITE + '/bao-gia/?id=' + id, SITE + '/bao-gia/tao.html?id=' + id + '&k=' + key, id, key, JSON.stringify(q), '', '']);
    return json_({ ok: true, id: id, key: key, ver: 1 });
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'list') return listQuotes_(p);
  if (p.action === 'get' && p.id) {
    const rec = findQuote_(p.id);
    if (!rec) return json_({ ok: false });
    const out = { ok: true, q: JSON.parse(rec.row[COL.json - 1]), ver: +rec.row[COL.ver - 1] || 1, cver: +rec.row[COL.cver - 1] || 0 };
    try { const ci = JSON.parse(rec.row[COL.cinfo - 1] || 'null'); if (ci && out.cver === out.ver) out.signed = ci; } catch (err) {}
    return json_(out);
  }
  return ContentService.createTextOutput('ITECHCT');
}

/* Danh sách báo giá cho trang quản lý (cần mã ADMIN_TOKEN) */
function listQuotes_(p) {
  const tok = PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
  if (!tok || String(p.token) !== tok) return json_({ ok: false, err: 'token' });
  const sh = qSheet_(), n = sh.getLastRow();
  if (n < 2) return json_({ ok: true, items: [] });
  const rows = sh.getRange(2, 1, n - 1, QHEAD.length).getValues();
  const items = rows.map(function (r) {
    return { id: r[COL.id - 1], key: r[COL.key - 1], so: r[COL.so - 1], kh: r[COL.kh - 1], sk: r[COL.sk - 1], total: +r[COL.total - 1] || 0, ver: +r[COL.ver - 1] || 1, st: r[COL.st - 1], upd: r[COL.upd - 1] ? new Date(r[COL.upd - 1]).toISOString() : '' };
  }).reverse();
  return json_({ ok: true, items: items });
}
/** Chạy 1 lần: tạo mã ADMIN_TOKEN và gửi về email ITECHCT để dán vào Cloudflare. */
function makeAdminToken() {
  const props = PropertiesService.getScriptProperties();
  let tok = props.getProperty('ADMIN_TOKEN');
  if (!tok) { tok = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); props.setProperty('ADMIN_TOKEN', tok); }
  MailApp.sendEmail(NOTIFY_EMAIL, 'ITECHCT – mã ADMIN_TOKEN cho trang quản lý báo giá',
    'Dán mã sau vào Cloudflare Pages > itechct-wifi > Settings > Variables and Secrets (Type: Secret, Name: ADMIN_TOKEN):\n\n' + tok + '\n\nKhông chia sẻ mã này.');
}
