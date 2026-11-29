/* Báo giá online ITECHCT – dùng chung cho trang lập và trang xem */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
const CTY = {
  ten: 'CÔNG TY TNHH CÔNG NGHỆ ITECHCT',
  mst: '1801610697',
  dc: '191T/6A Trần Vĩnh Kiết, KV2, P. An Bình, Q. Ninh Kiều, TP. Cần Thơ',
  dt: '0939 78 78 70',
  email: 'itechct@gmail.com',
  web: 'itechct-wifi.pages.dev',
  dd: 'Phạm Trường Trinh', cv: 'Giám đốc',
  bank: { ten: 'Vietcombank – CN Cần Thơ (Trụ sở)', bin: '970436', stk: '0111000331679', chu: 'CTY TNHH CONG NGHE ITECHCT' }
};

function b64e(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64d(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}
const vnd = n => Math.round(n).toLocaleString('vi-VN') + ' đ';
const fdate = s => { if (!s) return ''; const [y, m, d] = s.slice(0, 10).split('-'); return d + '/' + m + '/' + y; };
const fdt = s => s ? (s.length > 10 ? s.slice(11, 16) + ' ngày ' : '') + fdate(s) : '';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function totals(q) {
  const sub = q.items.reduce((a, it) => a + (+it.sl || 0) * (+it.dg || 0), 0);
  q.vat = 10; // VAT cố định 10%
  const vat = Math.round(sub * 10 / 100);
  return { sub, vat, total: sub + vat };
}

/* Đọc số thành chữ tiếng Việt */
function docSo(n) {
  n = Math.round(n);
  if (n === 0) return 'Không đồng';
  const cs = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  const doc3 = (x, full) => {
    const t = Math.floor(x / 100), c = Math.floor(x % 100 / 10), d = x % 10; let s = [];
    if (full || t) s.push(cs[t] + ' trăm');
    if (c === 0 && d) { if (full || t) s.push('lẻ'); }
    else if (c === 1) s.push('mười');
    else if (c > 1) s.push(cs[c] + ' mươi');
    if (d) s.push(d === 1 && c > 1 ? 'mốt' : d === 5 && c >= 1 ? 'lăm' : d === 4 && c > 1 ? 'tư' : cs[d]);
    return s.join(' ');
  };
  const units = ['', ' nghìn', ' triệu', ' tỷ', ' nghìn tỷ'];
  const parts = []; let i = 0;
  while (n > 0) { parts.unshift([n % 1000, i]); n = Math.floor(n / 1000); i++; }
  const out = parts.map(([x, u], k) => x ? doc3(x, k > 0) + units[u] : '').filter(Boolean).join(' ');
  return out.charAt(0).toUpperCase() + out.slice(1) + ' đồng';
}

const DIEU_KHOAN = [
  'Thanh toán 2 đợt: đặt cọc 50% khi xác nhận báo giá; 50% còn lại khi bàn giao, sau khi hai bên cùng kiểm tra tốc độ, dự phòng 5G và ký biên bản nghiệm thu. Mạng được kích hoạt chính thức cho chương trình sau khi hoàn tất thanh toán.',
  'Thanh toán chuyển khoản vào tài khoản công ty ITECHCT. Xuất hóa đơn GTGT (VAT) đầy đủ.',
  'Giá cước đường truyền áp dụng khi địa điểm có sẵn hạ tầng cáp quang; phần thiết bị theo khảo sát thực tế địa hình, diện tích.',
  'Đổi lịch hoặc hủy: chưa đăng ký đường truyền hoàn 100% tiền cọc; đã đăng ký đường truyền thì trừ cước đường truyền với nhà mạng; đã kéo cáp, setup thì trừ thêm công lắp đặt thực tế. Hoàn tiền trong 2 ngày làm việc.',
  'Bên thuê bảo quản thiết bị tại nơi diễn ra sự kiện từ lúc bàn giao đến khi thu hồi, giữ thiết bị khô ráo, không tự di chuyển, tháo dây hay rút điện. Thiết bị mất hoặc hư hỏng do bảo quản, hai bên phối hợp xử lý theo hợp đồng.'
];

const LUU_Y = [
  'Vui lòng kiểm tra kỹ thông tin sự kiện, thời gian setup – bàn giao – kết thúc trước khi xác nhận.',
  'Tên công ty, mã số thuế và địa chỉ phải đúng theo đăng ký thuế để ITECHCT xuất hóa đơn VAT chính xác.',
  'Giá thiết bị là tạm tính theo số khách; số lượng chính xác được chốt sau khảo sát địa điểm.',
  'Kỹ thuật trực tại chỗ được khuyến nghị cho sự kiện quan trọng, có livestream.'
];
/* Mã VietQR (chuẩn EMVCo/NAPAS) tạo ngay trên trang, không phụ thuộc dịch vụ ngoài */
function tlv(id, v) { v = String(v); return id + String(v.length).padStart(2, '0') + v; }
function crc16(str) { let c = 0xFFFF; for (let i = 0; i < str.length; i++) { c ^= str.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function vietqr(bin, stk, amount, info) {
  const acc = tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', stk)) + tlv('02', 'QRIBFTTA');
  let s = tlv('00', '01') + tlv('01', amount ? '12' : '11') + tlv('38', acc) + tlv('53', '704') + (amount ? tlv('54', String(amount)) : '') + tlv('58', 'VN') + (info ? tlv('62', tlv('08', info)) : '') + '6304';
  return s + crc16(s);
}
function bankBlock(q, t) {
  const b = CTY.bank, coc = Math.round(t.total / 2), nd = (q.so + ' COC').replace(/[^A-Za-z0-9 -]/g, '').slice(0, 25);
  setTimeout(() => drawQR(vietqr(b.bin, b.stk, coc, nd)), 0);
  return `<div class="bank"><div><h3 style="margin-top:0">Thông tin chuyển khoản</h3>
    <p>Ngân hàng: <b>${b.ten}</b></p><p>Số tài khoản: <b class="stk">${b.stk}</b></p><p>Chủ tài khoản: <b>${b.chu}</b></p>
    <p>Đặt cọc 50%: <b>${vnd(coc)}</b></p><p>Nội dung: <b>${esc(nd)}</b></p>
    <p class="gc">Quét mã VietQR bằng app ngân hàng — số tiền và nội dung điền sẵn.</p></div>
    <div class="qrbox"><img class="qr" id="qrimg" alt="Mã VietQR chuyển khoản đặt cọc ${esc(q.so)}"><div class="gc" style="text-align:center">VietQR · Napas 247</div></div></div>`;
}
function drawQR(text) {
  const go = () => { const qr = qrcode(0, 'M'); qr.addData(text); qr.make(); const img = document.getElementById('qrimg'); if (img) img.src = qr.createDataURL(6, 2); };
  if (window.qrcode) return go();
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = go; document.head.appendChild(s);
}
function renderQuote(q, el) {
  (q.items || []).forEach(it => { if (it.ten) it.ten = String(it.ten).replace('(40 người/bộ)', '(30 người/bộ)'); });
  const t = totals(q);
  const rows = q.items.map((it, i) => `<tr><td class="c">${i + 1}</td><td><b>${esc(it.ten)}</b>${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</td><td class="r nw">${esc(it.sl)} ${esc(it.dvt)}</td><td class="r">${vnd(+it.dg || 0)}</td><td class="c">10%</td><td class="r">${vnd((+it.sl || 0) * (+it.dg || 0))}</td></tr>`).join('');
  const kh = q.kh || {}, sk = q.sk || {};
  el.innerHTML = `
  <div class="brand"><img class="logoimg" src="/img/logo-itechct.png" alt="ITECHCT"><span class="tag">Wifi sự kiện · Cần Thơ</span></div>
  <h1>BÁO GIÁ ${esc(q.so)}</h1>
  <section class="two ft">
    <div><div class="lbl">Từ</div>
      <p><b>${CTY.ten}</b></p><p>${CTY.dc}</p><p>MST: ${CTY.mst}</p><p>Hotline: ${CTY.dt} · ${CTY.email}</p>
    </div>
    <div class="to"><div class="lbl">Đến</div>
      <p><b>${esc(kh.dv)}</b></p>${kh.dc ? `<p>${esc(kh.dc)}</p>` : ''}${kh.mst ? `<p>MST: ${esc(kh.mst)}</p>` : ''}
      ${kh.ten ? `<p>Người liên hệ: ${esc(kh.ten)}${kh.sdt ? ' · ' + esc(kh.sdt) : ''}</p>` : ''}${kh.email ? `<p>${esc(kh.email)}</p>` : ''}
    </div>
  </section>
  <dl class="meta">
    <div><dt>Ngày báo giá</dt><dd>${fdate(q.ngay)}</dd></div>
    <div><dt>Ngày hết hạn</dt><dd>${fdate(q.hl)}</dd></div>
    <div><dt>Tham khảo</dt><dd>${esc(sk.ten)}</dd></div>
    <div><dt>Người phụ trách</dt><dd>${esc(q.nv || CTY.dd)}</dd></div>
  </dl>
  ${(sk.dd || sk.su || sk.bg || sk.kt) ? `<div class="ev">${sk.dd ? `<span><b>Địa điểm:</b> ${esc(sk.dd)}</span>` : ''}${sk.su ? `<span><b>Setup:</b> ${fdt(sk.su)}</span>` : ''}${sk.bg ? `<span><b>Bàn giao:</b> ${fdt(sk.bg)}</span>` : ''}${sk.kt ? `<span><b>Kết thúc – thu hồi:</b> ${fdt(sk.kt)}</span>` : ''}</div>` : ''}
  <table class="qt"><thead><tr><th>#</th><th>Các mục</th><th>SL</th><th>Đơn giá</th><th>Thuế</th><th>Thành tiền</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot>
    <tr><td colspan="5" class="r">Chưa qua thuế</td><td class="r">${vnd(t.sub)}</td></tr>
    <tr><td colspan="5" class="r">VAT (10%)</td><td class="r">${vnd(t.vat)}</td></tr>
    <tr class="tt"><td colspan="5" class="r">Thành tiền</td><td class="r">${vnd(t.total)}</td></tr>
  </tfoot></table>
  <p class="chu">Bằng chữ: <i>${docSo(t.total)}.</i></p>
  ${bankBlock(q, t)}
  ${q.gc ? `<h3>Ghi chú</h3><p class="note">${esc(q.gc)}</p>` : ''}
  <h3>Quý khách xin lưu ý</h3>
  <ul class="dk">${LUU_Y.map(d => `<li>${d}</li>`).join('')}</ul>
  <h3>Điều khoản</h3>
  <ol class="dk">${DIEU_KHOAN.map(d => `<li>${d}</li>`).join('')}<li>Báo giá có hiệu lực đến hết ngày ${fdate(q.hl)}.</li></ol>
  <div class="sign"><div><b>ĐẠI DIỆN ITECHCT</b><div class="cv">${CTY.cv.toUpperCase()}</div><div class="who"><b>${CTY.dd}</b></div></div>
  <div><b>XÁC NHẬN CỦA KHÁCH HÀNG</b><div class="cv" id="sig-cv">&nbsp;</div><div id="sig-slot" class="who">(Ký xác nhận online bên dưới)</div></div></div>`;
  return t;
}
