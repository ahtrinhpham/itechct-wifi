/* Mẫu phiếu khảo sát ITECHCT – dùng chung cho trang khảo sát nhanh, công cụ vẽ và bản in hồ sơ.
   kind: chips (chọn nhiều) · radio (chọn 1) · num (số) · text · area */
window.KSDEF = {
  wifisk: ['🎉 Wifi sự kiện', [
    ['sukien', 'Loại sự kiện', 'radio', ['Tiệc tất niên', 'Hội nghị / hội thảo', 'Ra mắt sản phẩm', 'Đám cưới / tiệc', 'Hội chợ / triển lãm', 'Thể thao / ngoài trời', 'Khác']],
    ['ngay', 'Ngày sự kiện', 'text'], ['songay', 'Số ngày', 'num', null, 'ngày'],
    ['sokhach', 'Số khách', 'num', null, 'khách'],
    ['khonggian', 'Không gian', 'chips', ['Hội trường trong nhà', 'Ngoài trời', 'Nhiều phòng / tầng', 'Sảnh check-in', 'Khu báo chí / VIP']],
    ['dientich', 'Diện tích', 'num', null, 'm²'],
    ['livestream', 'Livestream / online', 'radio', ['Không', 'Facebook / YouTube', 'Zoom / Teams', 'Truyền hình / nhiều luồng']],
    ['duongtruyen', 'Đường truyền tại chỗ', 'radio', ['Có sẵn cáp quang', 'Phải kéo mới (gần, < 100 m)', 'Phải kéo mới (xa)', 'Dùng 4G/5G']],
    ['dien', 'Nguồn điện tại vị trí đặt thiết bị', 'radio', ['Có sẵn', 'Cần kéo thêm', 'Chưa rõ']],
    ['ip', 'Loại IP', 'radio', ['IP động', 'IP tĩnh']],
    ['ittruc', 'Kỹ thuật trực tại chỗ', 'radio', ['Không cần', '1 người', '2 người']],
    ['ghichu', 'Ghi chú (giờ setup/bàn giao, quy định địa điểm…)', 'area']]],
  lan: ['🌐 Mạng LAN / Wifi nội bộ', [
    ['loaict', 'Loại công trình', 'radio', ['Văn phòng', 'Nhà xưởng / kho', 'Trường học', 'Bệnh viện / phòng khám', 'Khách sạn / nhà hàng', 'Cơ quan nhà nước', 'Nhà ở']],
    ['sotang', 'Số tầng / khu', 'num', null, 'tầng'], ['dientich', 'Tổng diện tích', 'num', null, 'm²'],
    ['songuoi', 'Số người dùng', 'num', null, 'người'], ['diemmang', 'Số điểm mạng (ổ mạng) cần', 'num', null, 'điểm'],
    ['soap', 'Số bộ phát wifi dự kiến', 'num', null, 'bộ'],
    ['wifi', 'Yêu cầu wifi', 'chips', ['Phủ toàn bộ', 'Wifi khách riêng', 'Roaming liền mạch', 'Ngoài trời', 'Đăng nhập trang chào (captive portal)']],
    ['tran', 'Trần / tường', 'chips', ['Trần thạch cao', 'Trần bê tông', 'Trần cao > 6 m', 'Tường gạch', 'Vách kính', 'Có máng cáp sẵn']],
    ['rack', 'Tủ mạng', 'radio', ['Có tủ rack sẵn', 'Cần tủ mới 6–12U', 'Cần tủ mới 20–42U']],
    ['internet', 'Đường truyền', 'chips', ['VNPT', 'Viettel', 'FPT', '1 line', '2 line trở lên (cân bằng tải)', 'Cần IP tĩnh']],
    ['hientrang', 'Hiện trạng thiết bị', 'radio', ['Làm mới hoàn toàn', 'Nâng cấp một phần', 'Chỉ sửa lỗi / tối ưu']],
    ['ghichu', 'Ghi chú', 'area']]],
  cam: ['📹 Camera giám sát', [
    ['socam', 'Số camera trong nhà', 'num', null, 'mắt'], ['socamout', 'Số camera ngoài trời', 'num', null, 'mắt'],
    ['muctieu', 'Mục đích', 'chips', ['Quan sát chung', 'Nhận diện khuôn mặt', 'Đọc biển số xe', 'Đếm người', 'Chống trộm (cảnh báo)']],
    ['dophangiai', 'Độ phân giải', 'radio', ['2MP', '4MP', '8MP (4K)']],
    ['dem', 'Ban đêm', 'radio', ['Hồng ngoại', 'Có màu ban đêm', 'Không cần']],
    ['luutru', 'Lưu trữ', 'radio', ['7 ngày', '15 ngày', '30 ngày', '60 ngày trở lên']],
    ['xemxa', 'Xem từ xa', 'radio', ['Có – điện thoại', 'Có – nhiều người / phân quyền', 'Không']],
    ['dauthu', 'Đầu ghi / camera cũ', 'radio', ['Không có', 'Có – giữ lại', 'Có – thay mới']],
    ['dayday', 'Đi dây', 'chips', ['Có sẵn đường dây', 'Đi dây mới trong ống', 'Khoảng cách xa > 90 m', 'Cần cột / giá đỡ']],
    ['ghichu', 'Ghi chú (vị trí từng camera…)', 'area']]],
  server: ['🖥 Phòng server / tủ rack', [
    ['dientich', 'Diện tích phòng', 'num', null, 'm²'],
    ['dieuhoa', 'Điều hòa', 'radio', ['Có – chạy 24/7', 'Có – không chạy liên tục', 'Chưa có']],
    ['ups', 'UPS', 'radio', ['Có – còn tốt', 'Có – hết pin / yếu', 'Chưa có']],
    ['tiepdia', 'Tiếp địa / chống sét', 'radio', ['Có', 'Không', 'Chưa rõ']],
    ['pccc', 'An toàn', 'chips', ['Bình chữa cháy', 'Báo khói', 'Khóa cửa / kiểm soát ra vào', 'Camera phòng server', 'Sàn nâng']],
    ['thietbi', 'Thiết bị hiện có', 'chips', ['Server', 'NAS', 'Firewall', 'Core switch', 'Tổng đài', 'Đầu ghi camera']],
    ['sorack', 'Số tủ rack', 'num', null, 'tủ'],
    ['backup', 'Sao lưu', 'radio', ['Chưa có', 'Sao lưu thủ công', 'Tự động tại chỗ', 'Tự động + cloud']],
    ['ghichu', 'Ghi chú', 'area']]],
  audio: ['🔊 Âm thanh / phòng họp', [
    ['loaiphong', 'Không gian', 'radio', ['Phòng họp nhỏ (< 10 người)', 'Phòng họp vừa (10–30)', 'Hội trường (> 30)', 'Phát thanh toàn nhà máy']],
    ['songuoi', 'Số người', 'num', null, 'người'],
    ['nhucau', 'Nhu cầu', 'chips', ['Họp trực tuyến Zoom/Teams', 'Micro cổ ngỗng đại biểu', 'Micro không dây', 'Loa phát thanh', 'Màn hình / máy chiếu', 'Camera hội nghị']],
    ['soloa', 'Số loa', 'num', null, 'cái'], ['somic', 'Số micro', 'num', null, 'cái'],
    ['ghichu', 'Ghi chú', 'area']]],
  sw: ['💻 Phần mềm / ứng dụng', [
    ['nghiepvu', 'Nghiệp vụ', 'chips', ['Bán hàng', 'Kho', 'Chấm công / nhân sự', 'Quản lý xe', 'Đặt lịch', 'Website / landing page', 'Báo cáo / dashboard']],
    ['nguoidung', 'Số người dùng', 'num', null, 'người'],
    ['nentang', 'Nền tảng', 'chips', ['Web', 'App điện thoại', 'Cài máy tính', 'Chạy nội bộ', 'Cloud']],
    ['tichhop', 'Tích hợp', 'chips', ['Kế toán', 'Máy chấm công', 'Hóa đơn điện tử', 'Zalo / SMS', 'Excel hiện có']],
    ['thoihan', 'Thời hạn mong muốn', 'text'], ['ngansach', 'Ngân sách dự kiến', 'text'],
    ['ghichu', 'Mô tả yêu cầu', 'area']]],
  other: ['🔧 Thiết bị / hạng mục khác', [
    ['hangmuc', 'Hạng mục', 'chips', ['Máy tính / laptop', 'Máy in / photocopy', 'Tổng đài / điện thoại IP', 'Máy chấm công', 'Kiểm soát cửa', 'Bảo trì định kỳ', 'Cho thuê thiết bị']],
    ['soluong', 'Số lượng', 'num', null, ''],
    ['ghichu', 'Mô tả chi tiết', 'area']]]
};
