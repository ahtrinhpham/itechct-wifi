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

/* Giá bán cuối cùng từng dòng (đã trừ giảm giá dòng + giảm giá chung) – khách chỉ thấy giá này, không thấy chữ "chiết khấu" */
function gfac(q, pick) { pick = pick || []; const g = (q.items || []).reduce((a, it, i) => a + (!it.opt || pick.includes(i) ? Math.round((+it.sl || 0) * (+it.dg || 0) * (1 - (+it.ck || 0) / 100)) : 0), 0); const ck = q.ckt === 'vnd' ? Math.min(g, +q.ckv || 0) : g * (+q.ckv || 0) / 100; return { g, f: g ? 1 - ck / g : 1 }; }
function unitP(it, f) { return Math.round((+it.dg || 0) * (1 - (+it.ck || 0) / 100) * (f == null ? 1 : f)); }
function totals(q, pick) {
  pick = pick || [];
  const G = gfac(q, pick);
  const sub = (q.items || []).reduce((a, it, i) => a + (!it.opt || pick.includes(i) ? Math.round((+it.sl || 0) * unitP(it, G.f)) : 0), 0);
  const r = q.vat === 0 || q.vat === '0' ? 0 : (+q.vat || 10); q.vat = r;
  const vat = Math.round(sub * r / 100);
  return { gross: G.g, ck: G.g - sub, sub, vat, total: sub + vat };
}
/* Bản sao báo giá để hiển thị cho khách: đơn giá đã gồm mọi giảm giá */
function custView(q, pick) { pick = pick || []; const G = gfac(q, pick); const c = JSON.parse(JSON.stringify(q)); c.items = c.items.map((it, i) => Object.assign(it, { dg: unitP(it, it.opt && !pick.includes(i) ? 1 : G.f), ck: 0 })); c.ckv = 0; c._view = 1; return c; }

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
  'Hàng mới 100%, đầy đủ phụ kiện theo nhà sản xuất. Bảo hành theo chính sách hãng (ghi chú tại từng dòng).',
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
  if (q.coc === 'none') return '';
  const pb = q.bank && q.bank.stk ? q.bank : null, b = pb || CTY.bank, tb = q.loai === 'tb', noDep = q.coc === 'khong', pct = noDep ? 100 : payPct(q);
  const coc = Math.round(t.total * pct / 100), nd = q.ndck === false ? '' : (String(q.so).replace(/[^A-Za-z0-9]/g, '').slice(0, 9) + (pct >= 100 ? ' THANHTOAN' : tb ? ' TAMUNG' : q.loai === 'ht' ? ' TAMUNG THICONG' : ' COC WIFI SUKIEN')).trim().slice(0, 25);
  if (b.bin && b.stk) setTimeout(() => drawQR(vietqr(b.bin, b.stk, coc, nd)), 0);
  const title = noDep ? 'Thông tin thanh toán (không đặt cọc – thanh toán khi hoàn thành)' : pct >= 100 ? 'Chuyển khoản thanh toán' : 'Chuyển khoản ' + (q.loai === 'sk' || !q.loai ? 'đặt cọc' : 'tạm ứng') + ' ' + pct + '%';
  return `<div class="bank"><div><div class="bk-t">${title}</div><div class="bk-a">${vnd(coc)}</div>
    <p>Ngân hàng: <b>${esc(b.ten)}</b></p><p>Số tài khoản: <b class="stk">${esc(b.stk)}</b></p><p>Chủ tài khoản: <b>${esc(b.chu)}</b></p>
    ${nd ? `<p>Nội dung: <b>${esc(nd)}</b></p>` : ''}
    ${b.bin ? '<p class="gc">Quét mã VietQR bằng app ngân hàng — số tiền và nội dung điền sẵn.</p>' : ''}
    <p class="bk-warn"><b>Lưu ý:</b> Sau khi chuyển khoản, Quý khách vui lòng <b>gọi xác nhận với người phụ trách ITECHCT – Phạm Trường Trinh, 0939 78 78 70</b>. ${pb ? 'Tài khoản trên là tài khoản được ITECHCT chỉ định cho báo giá này.' : 'ITECHCT chỉ nhận thanh toán vào đúng tài khoản công ty ghi trên báo giá này.'}</p></div>
    ${b.bin ? `<div class="qrbox"><img class="qr" id="qrimg" alt="Mã VietQR ${esc(q.so)}"><div class="gc" style="text-align:center">VietQR · Napas 247</div></div>` : ''}</div>`;
}
const BANK_TN = { bin: '970436', ten: 'Vietcombank', stk: '0111000219967', chu: 'PHAM TRUONG TRINH' };
function drawQRto(id, text) { const go = () => { const img = document.getElementById(id); if (!img) return; const qr = qrcode(0, 'M'); qr.addData(text); qr.make(); img.src = qr.createDataURL(5, 2); }; if (window.qrcode) go(); else { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = go; document.head.appendChild(s); } }
function drawQR(text) {
  const go = () => { const qr = qrcode(0, 'M'); qr.addData(text); qr.make(); const img = document.getElementById('qrimg'); if (img) img.src = qr.createDataURL(6, 2); };
  if (window.qrcode) return go();
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = go; document.head.appendChild(s);
}
/* ===== Đa ngôn ngữ báo giá: vi · en · ko (song ngữ vi-en / vi-ko) ===== */
const I18N = {
  quote: ['BÁO GIÁ', 'QUOTATION', '견적서'], from: ['Từ', 'From', '공급자'], to: ['Gửi đến', 'To', '수신'],
  date: ['Ngày báo giá', 'Date', '견적일'], valid: ['Hiệu lực đến', 'Valid until', '유효기간'], pic: ['Người phụ trách', 'Contact person', '담당자'],
  items: ['Hạng mục', 'Items', '품목'], scope: ['Phạm vi công việc – trọn gói', 'Scope of work – lump sum', '작업 범위 – 일괄'],
  qty: ['SL', 'Qty', '수량'], price: ['Đơn giá', 'Unit price', '단가'], amount: ['Thành tiền', 'Amount', '금액'],
  subtotal: ['Cộng tiền hàng / dịch vụ', 'Subtotal', '소계'], lump: ['Giá trọn gói', 'Lump-sum price', '일괄 금액'],
  discount: ['Chiết khấu', 'Discount', '할인'], afterdisc: ['Cộng sau chiết khấu', 'Total after discount', '할인 후 금액'],
  vat: ['Thuế GTGT', 'VAT', '부가세'], novat: ['Giá không bao gồm VAT (không xuất hóa đơn)', 'Prices exclude VAT (no VAT invoice)', '부가세 별도 (세금계산서 미발행)'],
  total: ['Tổng thanh toán', 'Grand total', '총 합계'], words: ['Bằng chữ', 'In words', '금액(한글)'],
  opt: ['Hạng mục tùy chọn (không tính vào tổng – Quý khách tick để thêm)', 'Optional items (not included – tick to add)', '선택 품목 (합계 미포함 – 체크하여 추가)'],
  notes: ['Ghi chú', 'Notes', '비고'], attn: ['Quý khách xin lưu ý', 'Please note', '참고 사항'], terms: ['Điều khoản', 'Terms & conditions', '거래 조건'],
  pay: ['Thanh toán', 'Payment', '결제 조건'], time: ['Thời gian thực hiện / giao hàng', 'Delivery / execution time', '납기 / 시공 기간'], wty: ['Bảo hành', 'Warranty', '보증'],
  signB: ['ĐẠI DIỆN ITECHCT', 'FOR ITECHCT', 'ITECHCT 대표'], signA: ['XÁC NHẬN CỦA KHÁCH HÀNG', 'CUSTOMER CONFIRMATION', '고객 확인'], signHint: ['(Ký xác nhận online bên dưới)', '(Please sign online below)', '(아래에서 온라인 서명)'],
  brand: ['Hãng/Model', 'Brand/Model', '브랜드/모델'], origin: ['Xuất xứ', 'Origin', '원산지'], year: ['Năm SX', 'Year', '제조년도'],
  sec: ['Cộng', 'Subtotal', '소계'], validDays: ['Báo giá có hiệu lực trong 30 ngày.', 'This quotation is valid for 30 days.', '본 견적은 30일간 유효합니다.'],
  validTo: ['Báo giá có hiệu lực đến hết ngày', 'This quotation is valid until', '본 견적 유효기간:'],
  svc_tb: ['Cung cấp thiết bị', 'Equipment supply', '장비 공급'], svc_ht: ['Giải pháp hạ tầng CNTT', 'IT infrastructure solution', 'IT 인프라 솔루션'], svc_sk: ['Dịch vụ wifi sự kiện', 'Event Wi-Fi service', '행사 Wi-Fi 서비스'],
  place: ['Địa điểm', 'Location', '장소']
};
const LI = { vi: 0, en: 1, ko: 2 };
/* Hiệu lực báo giá: theo ngày / N ngày / không ghi */
function hlText(q, li) { li = li || 0; if (q.hlk === 'an' || (q.nodate && !q.hlk && false)) return ''; if (q.hlk === 'tu') return q.hltxt ? esc(q.hltxt) : ''; if (q.hlk === 'n' && +q.hln) return [`Báo giá có hiệu lực trong ${+q.hln} ngày kể từ ngày báo giá.`, `This quotation is valid for ${+q.hln} days from the quotation date.`, `본 견적은 견적일로부터 ${+q.hln}일간 유효합니다.`][li]; return q.nodate || !q.hl ? I18N.validDays[li] : I18N.validTo[li] + ' ' + fdate(q.hl) + '.'; }
function langs(q) { const l = q.lang || 'vi'; return l === 'vi-en' ? ['vi', 'en'] : l === 'vi-ko' ? ['vi', 'ko'] : [l]; }
function tr(q, k, plain) { const a = I18N[k]; if (!a) return k; const ls = langs(q); if (ls.length === 1) return a[LI[ls[0]]]; return plain ? a[0] + ' / ' + a[LI[ls[1]]] : a[0] + '<span class="l2"> / ' + a[LI[ls[1]]] + '</span>'; }
const TERMS_X = {
  en: { pay: ['Payment by bank transfer to ITECHCT company account. Full VAT invoice issued.', 'Prices exclude VAT; no VAT invoice issued (please inform us if a VAT invoice is required).'],
    tb: ['Brand-new genuine products with full manufacturer accessories. Warranty per manufacturer policy.', 'Delivery in Can Tho within 1–3 working days; other areas by agreement. Installation/configuration charged separately if requested.'],
    ht: ['Lump-sum price based on survey scope; out-of-scope work is quoted separately and done only with customer approval.', 'Equipment warranty per manufacturer; workmanship warranty 12 months from acceptance. Damage from lightning, fire, water or physical impact is excluded.'],
    sk: ['Line rates apply where fiber infrastructure is available; equipment according to actual site survey.', 'Rescheduling/cancellation: full refund of deposit if the line has not been registered; otherwise actual carrier and installation costs are deducted.'],
    attn: ['Please check scope, quantities, location and schedule carefully before confirming.', 'Company name, tax code and address must match tax registration for accurate VAT invoicing.'] },
  ko: { pay: ['ITECHCT 법인 계좌로 계좌이체. 부가세 세금계산서 발행.', '부가세 별도, 세금계산서 미발행 (세금계산서가 필요하시면 알려 주십시오).'],
    tb: ['정품 신제품, 제조사 구성품 일체 포함. 보증은 제조사 정책에 따름.', '껀터 시내 1–3 영업일 내 배송, 기타 지역은 협의. 설치·설정은 요청 시 별도 청구.'],
    ht: ['조사 범위 기준 일괄 금액이며, 범위 외 작업은 별도 견적 후 고객 승인 시 진행.', '장비는 제조사 보증, 시공 보증은 검수일로부터 12개월. 낙뢰·화재·침수·물리적 충격에 의한 손상은 제외.'],
    sk: ['회선 요금은 광케이블 인프라가 있는 장소 기준이며, 장비는 현장 조사에 따름.', '일정 변경/취소: 회선 미신청 시 계약금 전액 환불, 신청 후에는 실제 통신사 비용 및 설치비 공제.'],
    attn: ['확인 전에 작업 범위, 수량, 장소 및 일정을 꼼꼼히 확인해 주십시오.', '정확한 세금계산서 발행을 위해 회사명, 세금코드, 주소는 사업자 등록 정보와 일치해야 합니다.'] }
};
const PAYX = { '50-50': ['Tạm ứng 50% khi xác nhận báo giá; 50% còn lại khi nghiệm thu, bàn giao.', '50% advance upon confirmation; 50% upon acceptance & handover.', '견적 확인 시 50% 선급, 검수·인도 시 잔금 50%.'],
  '30-70': ['Tạm ứng 30% khi xác nhận báo giá; 70% còn lại khi nghiệm thu, bàn giao.', '30% advance upon confirmation; 70% upon acceptance & handover.', '견적 확인 시 30% 선급, 검수·인도 시 잔금 70%.'],
  '100': ['Thanh toán 100% khi giao hàng / nghiệm thu.', '100% payment upon delivery / acceptance.', '납품 / 검수 시 100% 결제.'],
  '100tr': ['Thanh toán 100% trước khi giao hàng / triển khai.', '100% payment before delivery / deployment.', '납품 / 시공 전 100% 선결제.'],
  '50-40-10': ['Tạm ứng 50% khi ký; 40% khi nghiệm thu; 10% sau thời gian bảo hành 12 tháng.', '50% upon signing; 40% upon acceptance; 10% after 12-month warranty.', '계약 시 50%, 검수 시 40%, 12개월 보증 후 10%.'],
  'cong30': ['Thanh toán 100% trong vòng 30 ngày kể từ ngày nghiệm thu và nhận hóa đơn.', '100% payment within 30 days after acceptance and invoice.', '검수 및 세금계산서 수령 후 30일 이내 100% 결제.'] };
function payPct(q) { const k = q.ttk; if (k === 'pct') return Math.min(100, Math.max(1, +q.ttp || 50)); if (k === '100' || k === '100tr' || k === 'cong30') return 100; if (k === '30-70') return 30; if (k === '50-50' || k === '50-40-10') return 50; const m = String(q.tt || '').match(/(\d{1,3})\s*%/); if (m) return Math.min(100, +m[1]); return q.loai === 'tb' ? 100 : 50; }

/* ===== Mẫu báo giá chuẩn văn bản Việt Nam (A4, Times New Roman) ===== */
function vnBank(q, t, pb, pct) {
  const amt = Math.round(t.total * pct / 100), nd = q.ndck === false ? '' : (String(q.so).replace(/[^A-Za-z0-9]/g, '').slice(0, 9) + (pct >= 100 ? ' THANHTOAN' : ' TAMUNG')).trim().slice(0, 25);
  const acc = []; if (q.qrc) acc.push(['c', CTY.bank, 'Tài khoản công ty']); if (q.qrp) acc.push(['p', BANK_TN, 'Tài khoản cá nhân Giám đốc']);
  const head = `<b>Chuyển khoản${pct < 100 ? ' (tạm ứng ' + pct + '%)' : ''}: ${(amt || 0).toLocaleString('vi-VN')} đ</b>${nd ? `<br>Nội dung: <b>${esc(nd)}</b>` : ''}`;
  if (!acc.length) return `<p style="margin:6px 0 0">${head}<br>${esc(pb.chu)} · STK <b>${esc(pb.stk)}</b> · ${esc(pb.ten)}. <i>Chuyển xong vui lòng gọi xác nhận.</i></p>`;
  acc.forEach(a => { if (a[1].bin) setTimeout(() => drawQRto('vqr-' + a[0], vietqr(a[1].bin, a[1].stk, amt, nd)), 0); });
  const tel = esc(String(q.nv || CTY.dt).replace(/^.*?(\d[\d .]{8,})$/, '$1'));
  const box = a => `<div style="display:flex;gap:6px;align-items:center;border:1px solid #999;border-radius:6px;padding:3px 8px 3px 4px"><img id="vqr-${a[0]}" alt="VietQR" style="width:78px;height:78px"><div style="font-size:13px;line-height:1.3;white-space:nowrap"><b>${esc(a[1].chu)}</b><br>STK <b>${esc(a[1].stk)}</b><br>${esc(String(a[1].ten).split(/\s[–-]\s/)[0])}</div></div>`;
  if (acc.length > 1) return `<div style="margin:6px 0 0;page-break-inside:avoid"><div style="font-size:14px">${head.replace('<br>', ' · ')} · <i>Chuyển xong gọi xác nhận: ${tel}</i></div><div style="display:flex;gap:10px;margin-top:3px">${acc.map(box).join('')}</div></div>`;
  return `<div style="margin:6px 0 0;page-break-inside:avoid;display:flex;gap:12px;align-items:center"><div style="flex:1;font-size:14px">${head}<br><i>Chuyển xong vui lòng gọi xác nhận: ${tel}</i></div>${acc.map(box).join('')}</div>`;
}
function renderVN(q, el, pick) {
  pick = pick || window.__optPick || [];
  if (!q._view) q = custView(q, pick);
  const t = totals(q, pick), T = (k, p) => tr(q, k, p), ls = langs(q), fo = ls.length === 1 && ls[0] !== 'vi', L2 = ls[1] || (ls[0] !== 'vi' ? ls[0] : '');
  const kh = q.kh || {}, sk = q.sk || {}, tb = q.loai === 'tb', ht = q.loai === 'ht' || tb, tg = !!q.tg, sp = !!q.showspec && (q.items || []).some(x => x.hang || x.xx || x.bh);
  const lamt = it => Math.round((+it.sl || 0) * (+it.dg || 0) * (1 - (+it.ck || 0) / 100)), up = it => Math.round((+it.dg || 0) * (1 - (+it.ck || 0) / 100));
  const nf = n => (+n || 0).toLocaleString('vi-VN');
  const nm = it => (fo && it.ten2 ? esc(it.ten2) : esc(it.ten)) + (ls.length > 1 && it.ten2 ? `<br><i style="color:#555">${esc(it.ten2)}</i>` : '') + (it.gc ? `<br><i style="font-size:12px;color:#444">${esc(it.gc)}</i>` : '') + (+it.ck ? `<br><span style="font-size:12px">(giá gốc ${nf(it.dg)}, CK ${it.ck}%)</span>` : '');
  const GN = { tb: 'Thiết bị', vt: 'Dây cáp & vật tư phụ', nc: 'Nhân công lắp đặt', dv: 'Dịch vụ / khác' }, gname = x => GN[x.nh] || x.nh || 'Thiết bị', isNC = x => x.nh === 'nc' || /^nhân công/i.test(x.nh || '');
  const all = q.items.map((it, i) => Object.assign({ _i: i }, it)), main = all.filter(x => !x.opt), opts = all.filter(x => x.opt);
  let view = main;
  if (q.ncmode === 'chung') { const lab = view.filter(isNC).reduce((a, x) => a + lamt(x), 0), base = view.filter(x => !isNC(x)).reduce((a, x) => a + lamt(x), 0); if (lab && base) view = view.filter(x => !isNC(x)).map(x => Object.assign(x, { dg: Math.round((+x.dg || 0) * (1 + lab / base)), gc: (x.gc ? x.gc + ' · ' : '') + 'đã gồm nhân công lắp đặt' })); }
  const rk = s => /vật tư/i.test(s) ? 1 : /^nhân công/i.test(s) ? 2 : /dịch vụ/i.test(s) ? 3 : 0, grouped = q.kieu === 'duan' && new Set(view.map(gname)).size > 1;
  const names = [...new Set(view.map(gname))].sort((a, b) => rk(a) - rk(b)), secs = grouped ? names.map(g => [g, view.filter(x => gname(x) === g)]) : [['', view]];
  const cols = 6 + (sp ? 3 : 0), RM = 'IVXLCDM';
  const roman = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || n + 1;
  let n = 0;
  const tdr = 'style="text-align:right;white-space:nowrap"', tdc = 'style="text-align:center"';
  const row = it => `<tr><td ${tdc}>${++n}</td><td>${nm(it)}</td>${sp ? `<td>${esc(it.hang || '')}</td><td ${tdc}>${esc(it.xx || '')}</td><td ${tdc}>${esc(it.bh || '')}</td>` : ''}<td ${tdc}>${esc(it.dvt)}</td><td ${tdc}>${esc(it.sl)}</td>${tg ? '' : `<td ${tdr}>${nf(up(it))}</td><td ${tdr}>${nf(lamt(it))}</td>`}</tr>`;
  const head = `<tr><th style="width:38px">STT</th><th>${fo ? T('items', 1) : 'Tên hàng hóa, dịch vụ' + (L2 ? `<br><i>${I18N.items[LI[L2]]}</i>` : '')}</th>${sp ? `<th>${T('brand', 1)}</th><th>${T('origin', 1)}</th><th>${T('wty', 1)}</th>` : ''}<th style="width:58px">ĐVT</th><th style="width:52px">${T('qty', 1)}</th>${tg ? '' : `<th style="width:110px">${T('price', 1)}<br>(VNĐ)</th><th style="width:120px">${T('amount', 1)}<br>(VNĐ)</th>`}</tr>`;
  const ncol = tg ? cols - 2 : cols;
  const body = secs.map(([g, arr], si) => (g ? `<tr><td ${tdc}><b>${roman(si)}</b></td><td colspan="${ncol - 1}"><b>${esc(g).toUpperCase()}</b></td></tr>` : '') + arr.map(row).join('') + (g && secs.length > 1 && !tg ? `<tr><td></td><td colspan="${ncol - 2}" style="text-align:right"><i>Cộng ${esc(g.toLowerCase())}</i></td><td ${tdr}><b>${nf(arr.reduce((a, x) => a + lamt(x), 0))}</b></td></tr>` : '')).join('');
  const sumRow = (label, v, b) => `<tr><td colspan="${ncol - 1}" style="text-align:right">${b ? '<b>' + label + '</b>' : label}</td><td ${tdr}>${b ? '<b>' + v + '</b>' : v}</td></tr>`;
  const sums = sumRow(tg ? T('lump') : 'Cộng tiền hàng' + (L2 ? ` <i>/ ${I18N.subtotal[LI[L2]]}</i>` : ''), nf(t.gross)) + (t.ck ? sumRow(T('discount') + (q.ckt !== 'vnd' && +q.ckv ? ' (' + q.ckv + '%)' : ''), '-' + nf(t.ck)) + sumRow(T('afterdisc'), nf(t.sub)) : '') + (+q.vat ? sumRow('Thuế GTGT (' + q.vat + '%)' + (L2 ? ` <i>/ ${I18N.vat[LI[L2]]}</i>` : ''), nf(t.vat)) : sumRow(T('novat'), '—')) + sumRow('TỔNG CỘNG TIỀN THANH TOÁN' + (L2 ? ` <i>/ ${I18N.total[LI[L2]]}</i>` : ''), nf(t.total), 1);
  const optTbl = opts.length ? `<p style="margin:10px 0 4px"><b>${T('opt')}</b></p><table class="vt"><tr><th style="width:38px"></th><th>Tên hàng hóa, dịch vụ</th><th style="width:58px">ĐVT</th><th style="width:52px">SL</th><th style="width:110px">Đơn giá</th><th style="width:120px">Thành tiền</th></tr>${opts.map(it => `<tr><td ${tdc}><input type="checkbox" class="optck" data-i="${it._i}" ${pick.includes(it._i) ? 'checked' : ''}></td><td>${nm(it)}</td><td ${tdc}>${esc(it.dvt)}</td><td ${tdc}>${esc(it.sl)}</td><td ${tdr}>${nf(up(it))}</td><td ${tdr}>${nf(lamt(it))}</td></tr>`).join('')}</table>` : '';
  const pb = q.bank && q.bank.stk ? q.bank : CTY.bank, pct = q.coc === 'khong' ? 100 : payPct(q);
  const payTxt = q.ttk === 'trong' ? '' : q.ttk && q.ttk !== 'macdinh' ? (q.ttk === 'custom' ? esc(q.tt || '') : q.ttk === 'pct' ? (pct >= 100 ? 'Thanh toán 100% khi xác nhận báo giá / trước khi triển khai.' : 'Tạm ứng ' + pct + '% khi xác nhận báo giá; ' + (100 - pct) + '% còn lại khi nghiệm thu, bàn giao.') : PAYX[q.ttk][0]) : (tb ? 'Thanh toán 100% khi giao hàng (hoặc theo thỏa thuận).' : ht ? 'Tạm ứng 50% khi xác nhận báo giá; 50% còn lại sau khi nghiệm thu, bàn giao.' : 'Đặt cọc 50% khi xác nhận báo giá; 50% còn lại khi bàn giao, nghiệm thu.');
  const dk = [
    ['Giá trên', (+q.vat ? 'đã bao gồm thuế GTGT ' + q.vat + '%' : 'chưa bao gồm thuế GTGT, không xuất hóa đơn') + (tb ? ', chi phí vận chuyển giao hàng' : ht ? ', chi phí vận chuyển, lắp đặt trong phạm vi báo giá' : '') + '.'],
    ['Chất lượng hàng hóa', tb || ht ? (q.coq && q.kieu === 'duan' && q.loai !== 'sk' ? 'Hàng mới 100%, chính hãng, có CO/CQ, phụ kiện theo tiêu chuẩn nhà sản xuất.' : 'Hàng mới 100%, phụ kiện theo tiêu chuẩn nhà sản xuất.') : 'Thiết bị chuyên dụng, kiểm tra hoạt động trước khi bàn giao.'],
    ['Thời gian thực hiện / giao hàng', esc(q.tgian || (tb ? '1–3 ngày làm việc kể từ khi xác nhận đặt hàng.' : ht ? 'Theo tiến độ thống nhất sau khi xác nhận báo giá.' : 'Theo lịch sự kiện đã thống nhất.'))],
    ['Địa điểm', esc(sk.dd || kh.dc || 'Theo yêu cầu của Quý khách')],
    ['Bảo hành', esc(q.bhanh || (tb ? 'Theo chính sách của hãng sản xuất.' : ht ? 'Thiết bị theo chính sách hãng; thi công 12 tháng kể từ ngày nghiệm thu.' : 'Hỗ trợ kỹ thuật trong suốt thời gian sự kiện.'))],
    payTxt ? ['Thanh toán', payTxt + ' Hình thức: chuyển khoản.'] : null,
    q.hlk === 'an' || (q.hlk === 'tu' && !q.hltxt) ? null : ['Hiệu lực báo giá', q.hlk === 'tu' ? esc(q.hltxt) : q.hlk === 'n' && +q.hln ? +q.hln + ' ngày kể từ ngày báo giá.' : q.nodate || !q.hl ? '30 ngày kể từ ngày báo giá.' : 'Đến hết ngày ' + fdate(q.hl) + '.']
  ];
  if (q.dkthem) String(q.dkthem).split('\n').filter(x => x.trim()).forEach(x => dk.push(['Khác', esc(x)]));
  const dkl = dk.filter(Boolean);
  const d = q.ngay ? new Date(q.ngay) : new Date(), ds = q.nodate ? 'ngày ...... tháng ...... năm ' + d.getFullYear() : `ngày ${String(d.getDate()).padStart(2, '0')} tháng ${String(d.getMonth() + 1).padStart(2, '0')} năm ${d.getFullYear()}`;
  const svcTitle = tb ? 'cung cấp thiết bị' : ht ? 'giải pháp hạ tầng công nghệ thông tin' : 'dịch vụ wifi sự kiện';
  el.innerHTML = `<style>.vn{font:14.5px/1.38 "Times New Roman",Times,serif;color:#000}.vn p{margin:3px 0}.vn table.vt{width:100%;border-collapse:collapse;margin:4px 0}.vn .vt th,.vn .vt td{border:1px solid #000;padding:3px 5px;vertical-align:top}.vn .vt th{background:#f2f2f2;text-align:center;font-weight:bold}.vn .lh{display:flex;gap:12px;align-items:center;border-bottom:2px solid #000;padding-bottom:5px;font-size:13.5px;line-height:1.35}.vn .lh img{height:46px}.vn h1{text-align:center;font-size:20px;margin:8px 0 0;letter-spacing:.5px}.vn .sig{display:flex;justify-content:space-between;text-align:center;margin-top:10px;page-break-inside:avoid}.vn .sig>div{width:46%}.vn .sig .seal{min-height:84px}.vn .sig .cv{min-height:0}.vn ol{margin:2px 0 2px 18px;padding:0}.vn ol li{margin:0}.vn .dk{columns:2;column-gap:22px}.vn .dk li{break-inside:avoid}@media (max-width:640px){.vn .dk{columns:1}}.vn .sign{margin-top:8px!important;padding-top:2px!important;border-top:0!important;page-break-inside:avoid;break-inside:avoid}.vn .sign .who{margin-top:50px!important}@media print{.vn #sig-slot.mu{visibility:hidden}}.vn .sign.sealed .ct .who{margin-top:96px!important}.vn .sign .seal{top:30px!important}.vn .sign .seal img{height:96px!important}@media print{@page{size:A4;margin:10mm 12mm}.vn .vt tr{page-break-inside:avoid}}</style>
  <div class="vn">
    <div class="lh"><img src="/img/logo-itechct.png" alt="ITECHCT"><div><b style="font-size:16px">${CTY.ten}</b><br>Địa chỉ: ${CTY.dc}<br>MST: ${CTY.mst} · ĐT: ${CTY.dt} · ${CTY.email} · ${CTY.web || 'itechct-wifi.pages.dev'}</div></div>
    ${!q.noqh ? '<div style="text-align:center;margin-top:4px;line-height:1.3"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b><span style="display:inline-block;border-bottom:1px solid #000;padding-bottom:3px;line-height:1.15">Độc lập – Tự do – Hạnh phúc</span></b></div>' : ''}
    <div style="display:flex;justify-content:space-between;margin-top:3px"><span>Số: <b>${esc(q.so)}</b><span id="qver" style="font-size:12px;color:#555;margin-left:6px"></span></span><i>Cần Thơ, ${ds}</i></div>
    <h1>BẢNG BÁO GIÁ${L2 ? ` <span style="font-size:16px;font-weight:normal">/ ${I18N.quote[LI[L2]]}</span>` : ''}</h1>
    <p style="text-align:center;margin:0 0 4px"><i>(V/v: ${esc(sk.ten || svcTitle)})</i></p>
    <p style="margin:4px 0"><b>Kính gửi:</b> ${esc(kh.dv || 'Quý khách hàng')}${kh.ten ? ` – Người liên hệ: ${esc(kh.ten)}${kh.sdt ? ' (' + esc(kh.sdt) + ')' : ''}` : ''}</p>
    ${kh.dc || kh.mst ? `<p style="margin:2px 0">${kh.dc ? 'Địa chỉ: ' + esc(kh.dc) : ''}${kh.mst ? ' · MST: ' + esc(kh.mst) : ''}</p>` : ''}
    <p style="margin:4px 0">${CTY.ten} trân trọng cảm ơn Quý khách và gửi bảng báo giá ${svcTitle} như sau:</p>
    ${!ht && (sk.su || sk.kt) ? `<p style="margin:4px 0">Thời gian: ${sk.su ? 'setup ' + fdt(sk.su) : ''}${sk.bg ? ' · bàn giao ' + fdt(sk.bg) : ''}${sk.kt ? ' · kết thúc ' + fdt(sk.kt) : ''}</p>` : ''}
    <table class="vt">${head}${body}${tg ? '' : sums}</table>
    ${tg ? `<table class="vt">${sums.replace(new RegExp('colspan="' + (ncol - 1) + '"', 'g'), 'colspan="1"')}</table>` : ''}
    ${fo ? '' : `<p style="margin:4px 0"><i><b>Số tiền bằng chữ:</b> ${docSo(t.total)}.</i></p>`}
    ${optTbl}
    ${(q.thang || []).filter(x => x && x.ten).length ? `<p style="margin:10px 0 4px"><b>Dịch vụ hằng tháng (tùy chọn, không cộng vào tổng)</b></p><table class="vt"><tr><th style="width:38px">STT</th><th>Dịch vụ</th><th style="width:150px">Đơn giá/tháng (VNĐ)</th></tr>${q.thang.filter(x => x && x.ten).map((x, i) => `<tr><td ${tdc}>${i + 1}</td><td>${esc(x.ten)}${x.gc ? `<br><i style="font-size:12px">${esc(x.gc)}</i>` : ''}</td><td ${tdr}>${nf(x.dg)}</td></tr>`).join('')}</table><p style="margin:2px 0;font-size:13px"><i>Chưa gồm VAT. Quý khách chọn khi ký xác nhận; có thể dừng bất cứ lúc nào, báo trước 30 ngày.</i></p>` : ''}
    ${q.gc ? `<p style="margin:8px 0"><b>Ghi chú:</b> ${esc(q.gc)}</p>` : ''}
    <p style="margin:6px 0 0"><b>ĐIỀU KHOẢN THƯƠNG MẠI${L2 ? ` / ${I18N.terms[LI[L2]].toUpperCase()}` : ''}</b></p>
    <ol class="${dkl.length > 4 ? 'dk' : ''}">${dkl.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join('')}</ol>
    ${q.coc === 'none' ? '' : vnBank(q, t, pb, pct)}
    ${q.coc !== 'none' && (q.qrc || q.qrp) ? '' : `<p style="margin:4px 0">Rất mong nhận được sự hợp tác của Quý khách. Liên hệ: <b>${esc(q.nv || CTY.dd + ' – ' + CTY.dt)}</b>.</p>`}
    <div class="sign sig${q.moc ? ' sealed' : ''}"><div><b>XÁC NHẬN CỦA KHÁCH HÀNG</b><br><i>(Ký, ghi rõ họ tên, đóng dấu)</i><div class="cv" id="sig-cv">&nbsp;</div><div id="sig-slot" class="who mu">${T('signHint', 1)}</div></div>
    <div class="ct"><b>${CTY.ten}</b><br><b>${CTY.cv.toUpperCase()}</b><div class="seal" id="ct-seal">${q.moc ? '<img src="/img/moc-chuky.png" alt="Mộc và chữ ký ITECHCT">' : ''}</div><div class="who"><b>${CTY.dd}</b></div></div></div>
  </div>`;
  vnFit(el);
  return t;
}
/* Điện thoại: giữ bố cục A4 (rộng 760px) và thu nhỏ vừa màn hình, khách có thể phóng to bằng 2 ngón */
function vnFit(el) {
  const fit = () => { const d = el.querySelector('.vn'); if (!d) return; d.style.zoom = ''; d.style.width = ''; const cs = getComputedStyle(el), W = (el.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0)) || window.innerWidth; if (W >= 740 || el.closest('.pdfmode')) return; d.style.width = '760px'; d.style.zoom = (W / 760).toFixed(3); };
  fit(); if (!el._vnfit) { el._vnfit = 1; window.addEventListener('resize', fit); }
}

function renderQuote(q, el, pick) {
  (q.items || []).forEach(it => { if (it.ten) it.ten = String(it.ten).replace('(40 người/bộ)', '(30 người/bộ)'); });
  pick = pick || window.__optPick || [];
  if (q.mau === 'vn') return renderVN(q, el, pick);
  if (!q._view) q = custView(q, pick);
  const t = totals(q, pick), T = (k, p) => tr(q, k, p), ls = langs(q), L2 = ls[1] || (ls[0] !== 'vi' ? ls[0] : ''), FX = L2 ? TERMS_X[L2] : null, foreignOnly = ls.length === 1 && ls[0] !== 'vi';
  const lamt = it => Math.round((+it.sl || 0) * (+it.dg || 0) * (1 - (+it.ck || 0) / 100));
  const nm = it => foreignOnly && it.ten2 ? esc(it.ten2) : esc(it.ten) + (ls.length > 1 && it.ten2 ? `<div class="l2" style="font-weight:400">${esc(it.ten2)}</div>` : '');
  const meta = it => !q.showspec ? '' : [it.hang && T('brand', 1) + ': ' + it.hang, it.xx && T('origin', 1) + ': ' + it.xx, it.nsx && T('year', 1) + ': ' + it.nsx, it.bh && T('wty', 1) + ': ' + it.bh].filter(Boolean).join(' · ');
  const GN = { tb: 'Thiết bị', vt: 'Dây cáp & vật tư phụ', nc: 'Nhân công lắp đặt', dv: 'Dịch vụ / khác' }, gname = x => GN[x.nh] || x.nh || 'Thiết bị', isNC = x => x.nh === 'nc' || /^nhân công/i.test(x.nh || '');
  const all = q.items.map((it, i) => Object.assign({ _i: i }, it)), main = all.filter(x => !x.opt), opts = all.filter(x => x.opt);
  const grouped = q.kieu !== 'thuong' && new Set(main.map(gname)).size > 1;
  let view = main;
  if (q.ncmode === 'chung') { const lab = view.filter(isNC).reduce((a, x) => a + lamt(x), 0), base = view.filter(x => !isNC(x)).reduce((a, x) => a + lamt(x), 0); if (lab && base) view = view.filter(x => !isNC(x)).map(x => Object.assign(x, { dg: Math.round((+x.dg || 0) * (1 + lab / base)), gc: (x.gc ? x.gc + ' · ' : '') + 'đã gồm nhân công lắp đặt' })); }
  const rk = s => /vật tư/i.test(s) ? 1 : /^nhân công/i.test(s) ? 2 : /dịch vụ/i.test(s) ? 3 : 0;
  const names = [...new Set(view.map(gname))].sort((a, b) => rk(a) - rk(b)), secs = grouped ? names.map(g => [g, view.filter(x => gname(x) === g)]) : [['', view]];
  const Lt = 'ABCDEFGHIJKLMNOP'; let n = 0;
  const priceCell = it => (+it.ck ? `<s class="mu" style="font-size:12px">${vnd(+it.dg || 0)}</s><br>−${+it.ck}% ` : '') + vnd(Math.round((+it.dg || 0) * (1 - (+it.ck || 0) / 100)));
  const row = it => `<tr><td class="c mu">${++n}</td><td><div class="it-n">${nm(it)}</div>${meta(it) ? `<div class="gc" style="color:#334155">${esc(meta(it))}</div>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</td><td class="r nw">${esc(it.sl)} <span class="mu">${esc(it.dvt)}</span></td><td class="r nw">${priceCell(it)}</td><td class="r nw b">${vnd(lamt(it))}</td></tr>`;
  const rows = secs.map(([g, arr], si) => (g ? `<tr class="grp"><td colspan="5" style="background:#eef4ff;font-weight:700">${Lt[si]}. ${esc(g)}</td></tr>` : '') + arr.map(row).join('') + (g && secs.length > 1 ? `<tr><td></td><td colspan="3" class="r mu">${T('sec', 1)} ${esc(g.toLowerCase())}</td><td class="r nw b">${vnd(arr.reduce((a, x) => a + lamt(x), 0))}</td></tr>` : '')).join('');
  n = 0; const cards = secs.map(([g, arr], si) => (g ? `<div class="li" style="background:#eef4ff;font-weight:700">${Lt[si]}. ${esc(g)}</div>` : '') + arr.map(it => `<div class="li"><div class="li-h"><span class="it-n">${nm(it)}</span><b class="nw">${vnd(lamt(it))}</b></div>${meta(it) ? `<div class="gc">${esc(meta(it))}</div>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}<div class="li-d">${esc(it.sl)} ${esc(it.dvt)} × ${vnd(Math.round((+it.dg || 0) * (1 - (+it.ck || 0) / 100)))}${+it.ck ? ' (−' + it.ck + '%)' : ''}</div></div>`).join('')).join('');
  const optHtml = opts.length ? `<h3 class="sec">${T('opt')}</h3><div class="mo">${opts.map(it => `<label class="mo-r" style="cursor:pointer"><div><input type="checkbox" class="optck noprint" data-i="${it._i}" ${pick.includes(it._i) ? 'checked' : ''} style="width:auto;margin-right:6px"><b>${nm(it)}</b>${meta(it) ? `<div class="gc">${esc(meta(it))}</div>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}<div class="gc">${esc(it.sl)} ${esc(it.dvt)} × ${vnd(+it.dg || 0)}</div></div><b class="nw">${vnd(lamt(it))}</b></label>`).join('')}</div>` : '';
  const kh = q.kh || {}, sk = q.sk || {}, tb = q.loai === 'tb', ht = q.loai === 'ht' || tb, tg = !!q.tg;
  const thang = (q.thang || []).filter(x => x && x.ten);
  const baseTerms = (tb ? DIEU_KHOAN_TB : ht ? DIEU_KHOAN_HT : DIEU_KHOAN).map(d => +q.vat ? d : d.replace('Xuất hóa đơn GTGT (VAT) đầy đủ.', 'Giá chưa bao gồm thuế GTGT, không xuất hóa đơn (nếu cần hóa đơn VAT vui lòng báo để điều chỉnh báo giá).'));
  const pctTxt = p => [ (p >= 100 ? 'Thanh toán 100% khi xác nhận báo giá / trước khi triển khai.' : 'Tạm ứng ' + p + '% khi xác nhận báo giá; ' + (100 - p) + '% còn lại khi nghiệm thu, bàn giao.'), (p >= 100 ? '100% payment upon confirmation / before deployment.' : p + '% advance upon confirmation; remaining ' + (100 - p) + '% upon acceptance & handover.'), (p >= 100 ? '견적 확인 시 / 시공 전 100% 결제.' : '견적 확인 시 ' + p + '% 선급, 검수·인도 시 잔금 ' + (100 - p) + '%.') ];
  const payTxt = q.ttk === 'trong' ? '' : q.ttk && q.ttk !== 'macdinh' ? (q.ttk === 'custom' ? esc(q.tt || '') : q.ttk === 'pct' ? pctTxt(payPct(q))[0] : PAYX[q.ttk][0]) : '';
  let terms = baseTerms.slice(); if (payTxt) terms[0] = '<b class="dk-b">' + payTxt + '</b>'; else if (q.ttk === 'trong') terms.shift();
  if (q.bank && q.bank.stk) terms = terms.map(d => d.replace(/tài khoản công ty ITECHCT/g, 'tài khoản ghi trên báo giá này'));
  if (q.tgian) terms.push('<b>' + T('time', 1) + ':</b> ' + esc(q.tgian)); if (q.bhanh) terms.push('<b>' + T('wty', 1) + ':</b> ' + esc(q.bhanh));
  if (q.dkthem) String(q.dkthem).split('\n').filter(x => x.trim()).forEach(x => terms.push(esc(x)));
  if (hlText(q, 0)) terms.push(hlText(q, 0));
  let termsX = [];
  if (FX) { termsX = [q.ttk === 'trong' ? '' : q.ttk && q.ttk !== 'macdinh' ? (q.ttk === 'custom' ? esc(q.tt || '') : q.ttk === 'pct' ? pctTxt(payPct(q))[LI[L2]] : PAYX[q.ttk][LI[L2]]) : PAYX[tb ? '100' : '50-50'][LI[L2]], +q.vat ? FX.pay[0] : FX.pay[1], ...(tb ? FX.tb : ht ? FX.ht : FX.sk)]; if (q.tgian) termsX.push(I18N.time[LI[L2]] + ': ' + esc(q.tgian)); if (q.bhanh) termsX.push(I18N.wty[LI[L2]] + ': ' + esc(q.bhanh)); termsX.push(hlText(q, LI[L2])); termsX = termsX.filter(Boolean); }
  if (q.bank && q.bank.stk) termsX = termsX.map(d => String(d).replace('ITECHCT 법인 계좌로', '견적서에 기재된 계좌로').replace('to ITECHCT company account', 'to the account stated in this quotation'));
  const attn = (tb ? LUU_Y_TB : ht ? LUU_Y_HT : LUU_Y).filter(d => +q.vat || !/hóa đơn VAT/.test(d));
  const svc = tb ? 'svc_tb' : ht ? 'svc_ht' : 'svc_sk';
  el.innerHTML = `<style>.l2{color:#64748b;font-size:.86em;font-weight:400}</style>
  <header class="qhead">
    <div class="brand"><img class="logoimg" src="/img/logo-itechct.png" alt="ITECHCT"><span class="tag">${tb ? 'Thiết bị CNTT · Cần Thơ' : ht ? 'Hạ tầng CNTT · Cần Thơ' : 'Wifi sự kiện · Cần Thơ'}</span></div>
    <div class="qtitle"><div class="k">${T('quote', 1)}</div><div class="sv">${T(svc, 1)}</div><div class="no">${esc(q.so)}</div><div class="qv" id="qver"></div></div>
  </header>
  <section class="parties">
    <div class="pt"><div class="lbl">${T('from', 1)}</div><b>${CTY.ten}</b><span>${CTY.dc}</span><span>MST ${CTY.mst}</span><span>${CTY.dt} · ${CTY.email}</span></div>
    <div class="pt"><div class="lbl">${T('to', 1)}</div><b>${esc(kh.dv)}</b>${kh.dc ? `<span>${esc(kh.dc)}</span>` : ''}${kh.mst ? `<span>MST ${esc(kh.mst)}</span>` : ''}${kh.ten ? `<span>${esc(kh.ten)}${kh.sdt ? ' · ' + esc(kh.sdt) : ''}</span>` : ''}${kh.email ? `<span>${esc(kh.email)}</span>` : ''}</div>
  </section>
  <dl class="meta">
    ${q.nodate ? '' : `<div><dt>${T('date')}</dt><dd>${fdate(q.ngay)}</dd></div>`}${q.hlk === 'an' || (q.nodate && !q.hlk) || (q.hlk === 'tu' && !q.hltxt) ? '' : `<div><dt>${T('valid')}</dt><dd>${q.hlk === 'tu' ? esc(q.hltxt) : q.hlk === 'n' && +q.hln ? +q.hln + ' ngày' : fdate(q.hl)}</dd></div>`}
    <div><dt>${T('pic')}</dt><dd>${esc(q.nv || CTY.dd)}</dd></div>
  </dl>
  <section class="evc">
    <div class="evt">${esc(sk.ten || (tb ? 'Cung cấp thiết bị' : ht ? 'Công trình' : 'Sự kiện'))}</div>
    ${sk.dd ? `<div class="evr"><span>${T('place')}</span><b>${esc(sk.dd)}</b></div>` : ''}
    ${sk.su ? `<div class="evr"><span>${tb ? 'Ngày giao hàng' : ht ? 'Bắt đầu thi công' : 'Bắt đầu setup'}</span><b>${fdt(sk.su)}</b></div>` : ''}
    ${sk.bg && !ht ? `<div class="evr"><span>Bàn giao</span><b>${fdt(sk.bg)}</b></div>` : ''}
    ${sk.kt ? `<div class="evr"><span>${tb ? 'Hạn giao hàng' : ht ? 'Dự kiến nghiệm thu' : 'Kết thúc – thu hồi'}</span><b>${fdt(sk.kt)}</b></div>` : ''}
  </section>
  <h3 class="sec">${tg ? T('scope') : T('items')}</h3>
  ${tg ? `<ol class="scope">${main.map(it => `<li><b>${nm(it)}</b>${it.sl && it.dvt ? ` <span class="mu">– ${esc(it.sl)} ${esc(it.dvt)}</span>` : ''}${it.gc ? `<div class="gc">${esc(it.gc)}</div>` : ''}</li>`).join('')}</ol>` : `<table class="qt"><thead><tr><th>#</th><th>${T('items')}</th><th class="r">${T('qty')}</th><th class="r">${T('price')}</th><th class="r">${T('amount')}</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="ql">${cards}</div>`}
  ${optHtml}
  <div class="tot">
    <div><span>${tg ? T('lump') : T('subtotal')}</span><span>${vnd(t.gross)}</span></div>
    ${t.ck ? `<div><span>${T('discount')}${q.ckt !== 'vnd' && +q.ckv ? ' ' + q.ckv + '%' : ''}</span><span>−${vnd(t.ck)}</span></div><div><span>${T('afterdisc')}</span><span>${vnd(t.sub)}</span></div>` : ''}
    ${+q.vat ? `<div><span>${T('vat')} ${q.vat}%</span><span>${vnd(t.vat)}</span></div>` : `<div><span>${T('novat')}</span><span>—</span></div>`}
    <div class="tt"><span>${T('total')}</span><span>${vnd(t.total)}</span></div>
    ${foreignOnly ? '' : `<div class="chu">${I18N.words[0]}: ${docSo(t.total)}.</div>`}
  </div>
  ${thang.length ? `<h3 class="sec">Dịch vụ hằng tháng – tuỳ chọn</h3><div class="mo">${thang.map(x => `<div class="mo-r"><div><b>${esc(x.ten)}</b>${x.gc ? `<div class="gc">${esc(x.gc)}</div>` : ''}</div><b class="nw">${vnd(+x.dg || 0)}<span class="mu">/tháng</span></b></div>`).join('')}<p class="gc" style="margin:6px 0 0">Chưa gồm VAT, không cộng vào tổng trên. Quý khách chọn dịch vụ muốn dùng khi ký xác nhận; có thể dừng bất cứ lúc nào, báo trước 30 ngày.</p></div>` : ''}
  ${bankBlock(q, t)}
  ${q.gc ? `<h3 class="sec">${T('notes')}</h3><p class="note">${esc(q.gc)}</p>` : ''}
  <h3 class="sec">${T('attn')}</h3>
  ${foreignOnly ? '' : `<ul class="dk">${attn.map(d => `<li>${d}</li>`).join('')}</ul>`}${FX ? `<ul class="dk l2">${FX.attn.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
  <h3 class="sec">${T('terms')}</h3>
  ${foreignOnly ? '' : `<ol class="dk">${terms.map(d => `<li>${d}</li>`).join('')}</ol>`}${termsX.length ? `<ol class="dk l2">${termsX.map(d => `<li>${d}</li>`).join('')}</ol>` : ''}
  <div class="sign${q.moc ? ' sealed' : ''}"><div class="ct"><b>${T('signB')}</b><div class="cv">${CTY.cv.toUpperCase()}</div><div class="seal" id="ct-seal">${q.moc ? '<img src="/img/moc-chuky.png" alt="Mộc và chữ ký ITECHCT">' : ''}</div><div class="who"><b>${CTY.dd}</b></div></div>
  <div><b>${T('signA')}</b><div class="cv" id="sig-cv">&nbsp;</div><div id="sig-slot" class="who mu">${T('signHint', 1)}</div></div></div>`;
  return t;
}
