/**
 * Nhận form "Yêu cầu báo giá" từ landing page Wifi sự kiện ITECHCT
 * -> ghi vào Google Sheet + gửi email thông báo.
 *
 * Cài đặt:
 * 1. Tạo Google Sheet mới -> Extensions (Tiện ích mở rộng) -> Apps Script.
 * 2. Dán toàn bộ file này vào, Save.
 * 3. Deploy -> New deployment -> Type: Web app
 *      Execute as: Me | Who has access: Anyone
 * 4. Copy URL Web app (…/exec) -> dán vào ENDPOINT trong index.html.
 */
const NOTIFY_EMAIL = 'itechct@gmail.com';
const FIELDS = ['ten', 'sdt', 'ngay', 'diadiem', 'sokhach', 'dientich', 'livestream', 'ip', 'ghichu'];
const HEADERS = ['Thời gian', 'Tên / đơn vị', 'SĐT / Zalo', 'Ngày sự kiện', 'Địa điểm', 'Số khách', 'Diện tích (m²)', 'Livestream', 'Loại IP', 'Ghi chú'];

function doPost(e) {
  const p = e.parameter || {};
  if (p.website) return ContentService.createTextOutput('ok'); // bẫy spam

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

  const row = [new Date()].concat(FIELDS.map(k => String(p[k] || '').slice(0, 1000)));
  sheet.appendRow(row);

  const body = HEADERS.map((h, i) => h + ': ' + row[i]).join('\n');
  MailApp.sendEmail(NOTIFY_EMAIL, '[Wifi sự kiện] Yêu cầu báo giá mới - ' + (p.ten || ''), body);

  return ContentService.createTextOutput('ok');
}
