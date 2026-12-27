/* Báo giá online ITECHCT – dùng chung cho trang lập và trang xem */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw4Ub-2l_p1Bvj1JLMNX4j3lMG1RQC6d8ABe40up3jWEy7KK3v2W_7R-flgW7uVtYiQCg/exec';
const CTY = {
  ten: 'CÔNG TY TNHH CÔNG NGHỆ ITECHCT',
  mst: '1801610697',
  dc: '191T/6A, Trần Vĩnh Kiết, KV2, Phường An Bình, Thành phố Cần Thơ',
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
  const r = q.vat === 0 || q.vat === '0' ? 0 : (+q.vat || 10); // 10% mặc định; 8% giảm thuế; 0 = không VAT
  q.vat = r;
  const vat = Math.round(sub * r / 100);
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
  '<b class="dk-b">Thanh toán 2 đợt: đặt cọc 50% khi xác nhận báo giá; 50% còn lại khi bàn giao, sau khi hai bên cùng kiểm tra tốc độ, dự phòng 5G và ký biên bản nghiệm thu. Mạng chỉ được kích hoạt chính thức cho chương trình sau khi hoàn tất thanh toán — đây là điều kiện tiên quyết, không có ngoại lệ.</b>',
  'Thanh toán chuyển khoản vào tài khoản công ty ITECHCT. Xuất hóa đơn GTGT (VAT) đầy đủ.',
  'Giá cước đường truyền áp dụng khi địa điểm có sẵn hạ tầng cáp quang; phần thiết bị theo khảo sát thực tế địa hình, diện tích.',
  'Đổi lịch hoặc hủy: chưa đăng ký đường truyền hoàn 100% tiền cọc; đã đăng ký đường truyền thì trừ cước đường truyền với nhà mạng; đã kéo cáp, setup thì trừ thêm công lắp đặt thực tế. Hoàn tiền trong 2 ngày làm việc.',
  'Bên thuê bảo quản thiết bị tại nơi diễn ra sự kiện từ lúc bàn giao đến khi thu hồi, giữ thiết bị khô ráo, không tự di chuyển, tháo dây hay rút điện. Thiết bị mất hoặc hư hỏng do bảo quản, hai bên phối hợp xử lý theo hợp đồng.'
];

const DIEU_KHOAN_HT = [
  '<b class="dk-b">Thanh toán 2 đợt: tạm ứng 50% khi xác nhận báo giá để đặt hàng thiết bị; 50% còn lại sau khi thi công xong, hai bên đo kiểm và ký biên bản nghiệm thu, bàn giao.</b>',
  'Thanh toán chuyển khoản vào tài khoản công ty ITECHCT. Xuất hóa đơn GTGT (VAT) đầy đủ.',
  'Giá trọn gói theo phạm vi khảo sát; hạng mục phát sinh ngoài phạm vi được báo giá bổ sung và chỉ thực hiện khi khách đồng ý.',
  'Bảo hành thiết bị theo chính sách hãng; bảo hành thi công 12 tháng kể từ ngày nghiệm thu. Không bảo hành hư hỏng do sét, cháy nổ, nước, tác động vật lý.',
  'Dịch vụ hằng tháng (nếu khách chọn) tính từ ngày nghiệm thu, thanh toán theo tháng hoặc quý, khách có thể dừng bằng thông báo trước 30 ngày.'
];
const LUU_Y_HT = [
  'Vui lòng kiểm tra kỹ phạm vi công việc, địa điểm và thời gian thi công trước khi xác nhận.',
  'Tên công ty, mã số thuế và địa chỉ phải đúng theo đăng ký thuế để ITECHCT xuất hóa đơn VAT chính xác.',
  'Thời gian thi công có thể điều chỉnh theo tiến độ mặt bằng và lịch làm việc của quý khách.',
  'Sau nghiệm thu, ITECHCT bàn giao sơ đồ mạng, mật khẩu quản trị và kết quả đo kiểm.'
];
const DIEU_KHOAN_TB = [
  '<b class="dk-b">Thanh toán 100% khi giao hàng (hoặc theo thỏa thuận), chuyển khoản vào tài khoản công ty ITECHCT.</b>',
  'Thanh toán chuyển khoản vào tài khoản công ty ITECHCT. Xuất hóa đơn GTGT (VAT) đầy đủ.',
  'Hàng mới 100%, chính hãng, đầy đủ phụ kiện theo nhà sản xuất. Bảo hành theo chính sách hãng (ghi chú tại từng dòng).',
  'Giao hàng tại Cần Thơ trong 1–3 ngày làm việc; khu vực khác theo thỏa thuận. Lắp đặt, cấu hình tính riêng nếu có yêu cầu.'
];
const LUU_Y_TB = ['Vui lòng kiểm tra kỹ chủng loại, số lượng trước khi xác nhận.', 'Tên công ty, mã số thuế và địa chỉ phải đúng theo đăng ký thuế để ITECHCT xuất hóa đơn VAT chính xác.', 'Giá có thể thay đổi theo tỷ giá / chính sách hãng sau thời hạn hiệu lực báo giá.'];
const LUU_Y = [
  'Vui lòng kiểm tra kỹ thông tin sự kiện, thời gian setup – bàn giao – kết thúc trước khi xác nhận.',
  'Tên công ty, mã số thuế và địa chỉ phải đúng theo đăng ký thuế để ITECHCT xuất hóa đơn VAT chính xác.',
  'Giá thiết bị là tạm tính theo số khách; số lượng chính xác được chốt sau khảo sát địa điểm.',
  'Kỹ thuật trực tại chỗ được khuyến nghị cho sự kiện quan trọng, có livestream.',
  'Lắp đặt thêm điểm phát wifi ngoài báo giá, hoặc thiết bị chuyên dụng (wifi ngoài trời tầm xa, cầu nối không dây, đường truyền riêng cho livestream…) được tính thêm.',
  'Phí lắp đặt đường truyền áp dụng khi địa điểm có sẵn hạ tầng cáp quang; trường hợp phải kéo thêm cáp quang, chi phí tính theo số mét và độ khó thi công thực tế.'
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
  const b = CTY.bank, tb = q.loai === 'tb', coc = tb ? t.total : Math.round(t.total / 2), nd = (String(q.so).replace(/[^A-Za-z0-9]/g, '').slice(0, 9) + (tb ? ' THANHTOAN THIETBI' : q.loai === 'ht' ? ' TAMUNG THICONG' : ' COC WIFI SUKIEN')).trim().slice(0, 25);
  setTimeout(() => drawQR(vietqr(b.bin, b.stk, coc, nd)), 0);
  return `<div class="bank"><div><div class="bk-t">${tb ? 'Chuyển khoản thanh toán' : 'Chuyển khoản ' + (q.loai === 'ht' ? 'tạm ứng' : 'đặt cọc') + ' 50%'}</div><div class="bk-a">${vnd(coc)}</div>
    <p>Ngân hàng: <b>${b.ten}</b></p><p>Số tài khoản: <b class="stk">${b.stk}</b></p><p>Chủ tài khoản: <b>${b.chu}</b></p>
    <p>Nội dung: <b>${esc(nd)}</b></p>
    <p class="gc">Quét mã VietQR bằng app ngân hàng — số tiền và nội dung điền sẵn.</p>
    <p class="bk-warn"><b>Lưu ý:</b> Trước khi chuyển khoản, Quý khách vui lòng <b>gọi xác nhận với người phụ trách ITECHCT – Phạm Trường Trinh, 0939 78 78 70</b>. ITECHCT chỉ nhận thanh toán vào đúng tài khoản công ty ghi trên báo giá này.</p></div>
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
  const amt = it => (+it.sl || 0) * (+it.dg || 0);
  const meta = it => !q.showspec ? '' : [it.hang && 'Hãng/Model: ' + it.hang, it.xx && 'Xuất xứ: ' + it.xx, it.nsx && 'Năm SX: ' + it.nsx, it.bh && 'Bảo hành: ' + it.bh].filter(Boolean).join(' · ');
  const GN = { tb: 'Thiết bị', vt: 'Dây cáp & vật tư phụ', nc: 'Nhân công lắp đặt', dv: 'Dịch vụ / khác' }, gname = x => GN[x.nh] || x.nh || 'Thiết bị', isNC = x => x.nh === 'nc' || /^nhân công/i.test(x.nh || ''), grouped = q.kieu !== 'thuong' && new Set(q.items.map(gname)).size > 1;
  let view = q.items.map(it => Object.assign({}, it));
  if (q.ncmode === 'chung') { const lab = view.filter(isNC).reduce((a, x) => a + amt(x), 0), base = view.filter(x => !isNC(x)).reduce((a, x) => a + amt(x), 0); if (lab && base) { view = view.filter(x => !isNC(x)).map(x => Object.assign(x, { dg: Math.round((+x.dg || 0) * (1 + lab / base)), gc: (x.gc ? x.gc + ' · ' : '') + 'đã gồm nhân công lắp đặt' })); } }
  const names = [...new Set(view.map(gname))].sort((a, b) => (/vật tư/i.test(a) ? 1 : /^nhân công/i.test(a) ? 2 : /dịch vụ/i.test(a) ? 3 : 0) - (/vật tư/i.test(b) ? 1 : /^nhân công/i.test(b) ? 2 : /dịch vụ/i.test(b) ? 3 : 0)), secs = grouped ? names.map(g => [g, view.filter(x => gname(x) === g)]) : [['', view]];
  let n = 0; const L = 'ABCDEFGHIJKLMNOP';
  const rows = secs.map(([g, arr], si) => (g ? `<tr class="grp"><td colspan="5" style="background:#eef4ff;font-weight:700">${L[si]}. ${esc(g)}</td></tr>` : '') + arr.map(it => `<tr><td class="c mu">${++n}</td><td><div class="it-n">${esc(it.ten)}</div>${meta(it) ? `<div class="gc" style="color:#334155">${esc(meta(it))}</div>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</td><td class="r nw">${esc(it.sl)} <span class="mu">${esc(it.dvt)}</span></td><td class="r nw">${vnd(+it.dg || 0)}</td><td class="r nw b">${vnd(amt(it))}</td></tr>`).join('') + (g && secs.length > 1 ? `<tr><td></td><td colspan="3" class="r mu">Cộng ${esc(g.toLowerCase())}</td><td class="r nw b">${vnd(arr.reduce((a, x) => a + amt(x), 0))}</td></tr>` : '')).join('');
  n = 0; const cards = secs.map(([g, arr], si) => (g ? `<div class="li" style="background:#eef4ff;font-weight:700">${L[si]}. ${esc(g)}</div>` : '') + arr.map(it => `<div class="li"><div class="li-h"><span class="it-n">${esc(it.ten)}</span><b class="nw">${vnd(amt(it))}</b></div>${meta(it) ? `<div class="gc">${esc(meta(it))}</div>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}<div class="li-d">${esc(it.sl)} ${esc(it.dvt)} × ${vnd(+it.dg || 0)}</div></div>`).join('')).join('');
  const kh = q.kh || {}, sk = q.sk || {}, tb = q.loai === 'tb', ht = q.loai === 'ht' || tb, tg = !!q.tg;
  const thang = (q.thang || []).filter(x => x && x.ten);
  el.innerHTML = `
  <header class="qhead">
    <div class="brand"><img class="logoimg" src="/img/logo-itechct.png" alt="ITECHCT"><span class="tag">${tb ? 'Thiết bị CNTT · Cần Thơ' : ht ? 'Hạ tầng CNTT · Cần Thơ' : 'Wifi sự kiện · Cần Thơ'}</span></div>
    <div class="qtitle"><div class="k">BÁO GIÁ</div><div class="sv">${tb ? 'Cung cấp thiết bị' : ht ? 'Giải pháp hạ tầng CNTT' : 'Dịch vụ wifi sự kiện'}</div><div class="no">${esc(q.so)}</div><div class="qv" id="qver"></div></div>
  </header>
  <section class="parties">
    <div class="pt"><div class="lbl">Từ</div><b>${CTY.ten}</b><span>${CTY.dc}</span><span>MST ${CTY.mst}</span><span>${CTY.dt} · ${CTY.email}</span></div>
    <div class="pt"><div class="lbl">Gửi đến</div><b>${esc(kh.dv)}</b>${kh.dc ? `<span>${esc(kh.dc)}</span>` : ''}${kh.mst ? `<span>MST ${esc(kh.mst)}</span>` : ''}${kh.ten ? `<span>${esc(kh.ten)}${kh.sdt ? ' · ' + esc(kh.sdt) : ''}</span>` : ''}${kh.email ? `<span>${esc(kh.email)}</span>` : ''}</div>
  </section>
  <dl class="meta">
    ${q.nodate ? '' : `<div><dt>Ngày báo giá</dt><dd>${fdate(q.ngay)}</dd></div>
    <div><dt>Hiệu lực đến</dt><dd>${fdate(q.hl)}</dd></div>`}
    <div><dt>Người phụ trách</dt><dd>${esc(q.nv || CTY.dd)}</dd></div>
  </dl>
  <section class="evc">
    <div class="evt">${esc(sk.ten || (tb ? 'Cung cấp thiết bị' : ht ? 'Công trình' : 'Sự kiện'))}</div>
    ${sk.dd ? `<div class="evr"><span>Địa điểm</span><b>${esc(sk.dd)}</b></div>` : ''}
    ${sk.su ? `<div class="evr"><span>${tb ? 'Ngày giao hàng' : ht ? 'Bắt đầu thi công' : 'Bắt đầu setup'}</span><b>${fdt(sk.su)}</b></div>` : ''}
    ${sk.bg && !ht ? `<div class="evr"><span>Bàn giao</span><b>${fdt(sk.bg)}</b></div>` : ''}
    ${sk.kt ? `<div class="evr"><span>${tb ? 'Hạn giao hàng' : ht ? 'Dự kiến nghiệm thu' : 'Kết thúc – thu hồi'}</span><b>${fdt(sk.kt)}</b></div>` : ''}
  </section>
  <h3 class="sec">${tg ? 'Phạm vi công việc – trọn gói' : 'Hạng mục'}</h3>
  ${tg ? `<ol class="scope">${q.items.map(it => `<li><b>${esc(it.ten)}</b>${it.sl && it.dvt ? ` <span class="mu">– ${esc(it.sl)} ${esc(it.dvt)}</span>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</li>`).join('')}</ol>` : `<table class="qt"><thead><tr><th>#</th><th>Hạng mục</th><th class="r">SL</th><th class="r">Đơn giá</th><th class="r">Thành tiền</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="ql">${cards}</div>`}
  <div class="tot">
    <div><span>${tg ? 'Giá trọn gói' : 'Cộng tiền dịch vụ'}</span><span>${vnd(t.sub)}</span></div>
    ${+q.vat ? `<div><span>Thuế GTGT ${q.vat}%</span><span>${vnd(t.vat)}</span></div>` : `<div><span>Giá không bao gồm VAT (không xuất hóa đơn)</span><span>—</span></div>`}
    <div class="tt"><span>Tổng thanh toán</span><span>${vnd(t.total)}</span></div>
    <div class="chu">Bằng chữ: ${docSo(t.total)}.</div>
  </div>
  ${thang.length ? `<h3 class="sec">Dịch vụ hằng tháng – tuỳ chọn</h3><div class="mo">${thang.map(x => `<div class="mo-r"><div><b>${esc(x.ten)}</b>${x.gc ? `<div class="gc">${esc(x.gc)}</div>` : ''}</div><b class="nw">${vnd(+x.dg || 0)}<span class="mu">/tháng</span></b></div>`).join('')}<p class="gc" style="margin:6px 0 0">Chưa gồm VAT, không cộng vào tổng trên. Quý khách chọn dịch vụ muốn dùng khi ký xác nhận; có thể dừng bất cứ lúc nào, báo trước 30 ngày.</p></div>` : ''}
  ${bankBlock(q, t)}
  ${q.gc ? `<h3 class="sec">Ghi chú</h3><p class="note">${esc(q.gc)}</p>` : ''}
  <h3 class="sec">Quý khách xin lưu ý</h3>
  <ul class="dk">${(tb ? LUU_Y_TB : ht ? LUU_Y_HT : LUU_Y).filter(d => +q.vat || !/hóa đơn VAT/.test(d)).map(d => `<li>${d}</li>`).join('')}</ul>
  <h3 class="sec">Điều khoản</h3>
  <ol class="dk">${(tb ? DIEU_KHOAN_TB : ht ? DIEU_KHOAN_HT : DIEU_KHOAN).map(d => +q.vat ? d : d.replace('Xuất hóa đơn GTGT (VAT) đầy đủ.', 'Giá chưa bao gồm thuế GTGT, không xuất hóa đơn (nếu cần hóa đơn VAT vui lòng báo để điều chỉnh báo giá).')).map(d => `<li>${d}</li>`).join('')}${q.nodate ? '<li>Báo giá có hiệu lực trong 30 ngày.</li>' : `<li>Báo giá có hiệu lực đến hết ngày ${fdate(q.hl)}.</li>`}</ol>
  <div class="sign"><div class="ct"><b>ĐẠI DIỆN ITECHCT</b><div class="cv">${CTY.cv.toUpperCase()}</div><div class="seal" id="ct-seal"></div><div class="who"><b>${CTY.dd}</b></div></div>
  <div><b>XÁC NHẬN CỦA KHÁCH HÀNG</b><div class="cv" id="sig-cv">&nbsp;</div><div id="sig-slot" class="who mu">(Ký xác nhận online bên dưới)</div></div></div>`;
  return t;
}
