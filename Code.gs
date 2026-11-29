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
