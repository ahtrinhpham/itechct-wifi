/* Báo giá online ITECHCT – dùng chung cho trang lập và trang xem */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
const CTY = {
  ten: 'CÔNG TY TNHH CÔNG NGHỆ ITECHCT',
  mst: '1801610697',
  dc: '191T/6A Trần Vĩnh Kiết, KV2, P. An Bình, Q. Ninh Kiều, TP. Cần Thơ',
  dt: '0939 78 78 70',
  email: 'itechct@gmail.com',
  web: 'itechct-wifi.pages.dev',
  dd: 'Phạm Trường Trinh', cv: 'Giám đốc'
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

function renderQuote(q, el) {
  const t = totals(q);
  const rows = q.items.map((it, i) => `<tr><td class="c">${i + 1}</td><td>${esc(it.ten)}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</td><td class="c">${esc(it.dvt)}</td><td class="r">${esc(it.sl)}</td><td class="r">${it.dg ? vnd(it.dg) : '0 đ'}</td><td class="r">${vnd((+it.sl || 0) * (+it.dg || 0))}</td></tr>`).join('');
  const kh = q.kh || {}, sk = q.sk || {};
  el.innerHTML = `
  <header class="qh">
    <div><b class="cty">${CTY.ten}</b><div>MST: ${CTY.mst}</div><div>${CTY.dc}</div><div>ĐT: ${CTY.dt} · ${CTY.email}</div></div>
    <div class="qno"><div>Số: <b>${esc(q.so)}</b></div><div>Ngày: ${fdate(q.ngay)}</div><div>Hiệu lực đến: <b>${fdate(q.hl)}</b></div></div>
  </header>
  <h1>BÁO GIÁ DỊCH VỤ WIFI SỰ KIỆN</h1>
  <section class="two">
    <div><h3>Kính gửi</h3>
      <p><b>${esc(kh.dv)}</b></p>
      ${kh.mst ? `<p>MST: ${esc(kh.mst)}</p>` : ''}${kh.dc ? `<p>${esc(kh.dc)}</p>` : ''}
      <p>Người liên hệ: ${esc(kh.ten)}${kh.sdt ? ' · ' + esc(kh.sdt) : ''}</p>${kh.email ? `<p>${esc(kh.email)}</p>` : ''}
    </div>
    <div><h3>Sự kiện</h3>
      <p><b>${esc(sk.ten)}</b></p>${sk.dd ? `<p>Địa điểm: ${esc(sk.dd)}</p>` : ''}
      ${sk.su ? `<p>Bắt đầu setup: ${fdt(sk.su)}</p>` : ''}${sk.bg ? `<p>Bàn giao: ${fdt(sk.bg)}</p>` : ''}${sk.kt ? `<p>Kết thúc – thu hồi: ${fdt(sk.kt)}</p>` : ''}
    </div>
  </section>
  <table class="qt"><thead><tr><th>STT</th><th>Hạng mục</th><th>ĐVT</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot>
    <tr><td colspan="5" class="r">Cộng tiền dịch vụ</td><td class="r">${vnd(t.sub)}</td></tr>
    <tr><td colspan="5" class="r">Thuế GTGT ${+q.vat || 0}%</td><td class="r">${vnd(t.vat)}</td></tr>
    <tr class="tt"><td colspan="5" class="r">TỔNG CỘNG</td><td class="r">${vnd(t.total)}</td></tr>
  </tfoot></table>
  <p class="chu">Bằng chữ: <i>${docSo(t.total)}.</i></p>
  ${q.gc ? `<p class="note">Ghi chú: ${esc(q.gc)}</p>` : ''}
  <h3>Điều khoản</h3>
  <ol class="dk">${DIEU_KHOAN.map(d => `<li>${d}</li>`).join('')}<li>Báo giá có hiệu lực đến hết ngày ${fdate(q.hl)}.</li></ol>
  <div class="sign"><div><b>ĐẠI DIỆN ITECHCT</b><div class="cv">${CTY.cv.toUpperCase()}</div><div class="who"><b>${CTY.dd}</b></div></div>
  <div><b>XÁC NHẬN CỦA KHÁCH HÀNG</b><div class="cv" id="sig-cv">&nbsp;</div><div id="sig-slot" class="who">(Ký xác nhận online bên dưới)</div></div></div>`;
  return t;
}
