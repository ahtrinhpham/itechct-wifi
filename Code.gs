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
  let q;
  try { q = b64d_(p.q); } catch (err) { return ContentService.createTextOutput('bad'); }
  const ss = getSheet_().ss;
  let sh = ss.getSheetByName('XacNhanBaoGia');
  if (!sh) { sh = ss.insertSheet('XacNhanBaoGia'); sh.appendRow(['Thời gian', 'Số báo giá', 'Khách hàng', 'Sự kiện', 'Tổng (đ)', 'Người ký', 'Chức vụ', 'Email', 'Link báo giá']); sh.setFrozenRows(1); }
  let sub = 0; (q.items || []).forEach(function (it) { sub += (+it.sl || 0) * (+it.dg || 0); });
  q.vat = 10; const vat = Math.round(sub * 10 / 100), total = sub + vat;
  const link = 'https://itechct-wifi.pages.dev/bao-gia/?q=' + p.q;
  sh.appendRow([new Date(), q.so, (q.kh || {}).dv, (q.sk || {}).ten, total, p.ten, p.cv, p.email, link]);

  const rows = (q.items || []).map(function (it, i) {
    return '<tr><td>' + (i + 1) + '</td><td>' + esc_(it.ten) + '</td><td style="text-align:right">' + esc_(it.sl) + ' ' + esc_(it.dvt) + '</td><td style="text-align:right">' + vnd_(it.dg) + '</td><td style="text-align:right">' + vnd_((+it.sl || 0) * (+it.dg || 0)) + '</td></tr>';
  }).join('');
  const html = '<div style="font-family:Arial,sans-serif;color:#0D2240">'
    + '<h2 style="margin:0 0 8px">Xác nhận báo giá ' + esc_(q.so) + '</h2>'
    + '<p><b>' + esc_((q.kh || {}).dv) + '</b> đã ký xác nhận báo giá dịch vụ wifi sự kiện của CÔNG TY TNHH CÔNG NGHỆ ITECHCT.</p>'
    + '<p>Sự kiện: <b>' + esc_((q.sk || {}).ten) + '</b>' + ((q.sk || {}).dd ? ' – ' + esc_(q.sk.dd) : '') + '</p>'
    + '<table cellpadding="6" style="border-collapse:collapse;font-size:14px" border="1"><tr style="background:#0D2240;color:#fff"><th>STT</th><th>Hạng mục</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>' + rows
    + '<tr><td colspan="4" style="text-align:right">Cộng</td><td style="text-align:right">' + vnd_(sub) + '</td></tr>'
    + '<tr><td colspan="4" style="text-align:right">VAT ' + (+q.vat || 0) + '%</td><td style="text-align:right">' + vnd_(vat) + '</td></tr>'
    + '<tr><td colspan="4" style="text-align:right"><b>TỔNG CỘNG</b></td><td style="text-align:right"><b>' + vnd_(total) + '</b></td></tr></table>'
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
