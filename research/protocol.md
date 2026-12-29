# Hồ sơ nghiên cứu · sao chép vào private/ trước khi điền

## 01 · Literature review
Ngày, cơ sở dữ liệu, chuỗi truy vấn, giới hạn, tiêu chí loại, công trình bị loại và lý do.

| DOI / phiên bản / trang | Dữ liệu và split | Action / reward | Budget | Đối chứng | Ước lượng và bất định | Hạn chế | Bằng chứng trái chiều |
|---|---|---|---|---|---|---|---|

## 02 · Câu hỏi
Trên quần thể …, thay … bằng … trong ngân sách …, endpoint chính … đổi bao nhiêu? H0 … H1 … Ngưỡng có ích … Kết quả bác bỏ …

## 03 · Kiểm tra khoảng trống
Phương pháp gần nhất … Truy vấn phản chứng … Bằng chứng đã giải quyết … Điều chưa biết … Dừng nếu …

## 04 · Phương pháp
Đầu vào hợp lệ trước quyết định … Pseudocode … Cập nhật … Chi phí … Giả định … Rủi ro leakage …

## 05 · Cấu hình
```json
{"dataset_revision":null,"license":null,"split_hash":null,"model":null,"checkpoint":null,"optimizer":null,"steps":null,"validation_queries":null,"seeds":[],"arms":[],"reward":null,"policy":null,"search_space":{},"primary_metric":null,"commit":null,"hardware":null}
```

## 06 · Baseline
| Tên / phiên bản | Lý do chọn | Dữ liệu và compute chung | Budget tuning | Khác biệt còn lại |
|---|---|---|---|---|

## 07 · Ablation
| Một yếu tố đổi | Mức đối chứng | Mức can thiệp | Giữ cố định | Dự đoán trước chạy | Tiêu chí dừng |
|---|---|---|---|---|---|

## 08 · Phân tích thống kê
Đơn vị độc lập … Ghép cặp … Cỡ mẫu và lý do … CI … Multiple comparisons … Missing runs … Phân tích bổ sung …

## 09 · Nhật ký
| Run / UTC | Lệnh / môi trường | Config hash | Seed | Split | Steps / giây | Metric / đơn vị | Log / checkpoint | Trạng thái |
|---|---|---|---|---|---|---|---|---|

## 10 · Thất bại
Hiện tượng … Trace tối thiểu … Giả thuyết cạnh tranh … Phép thử phân biệt … Ảnh hưởng kết luận … Giữ cả run lỗi …

## 11 · Tái lập
- [ ] Kiểm giấy phép, quyền riêng tư, hash và split
- [ ] Khóa phiên bản, seed, lệnh, phần cứng và nguồn bất định
- [ ] Chạy lại từ sạch, so sai số với ngưỡng đăng ký trước
- [ ] Khóa test đến khi chốt policy, báo mọi baseline và kết quả âm

## 12 · Manuscript
Abstract → vấn đề và phạm vi → related work → phương pháp → giao thức → kết quả kèm CI → failure cases → giới hạn, đạo đức → artifact. Mỗi claim trỏ tới bảng, run và nguồn.

## 13 · Đóng góp
Claim hẹp nhất … So với công trình gần nhất … Phần kế thừa … Phần mới có bằng chứng … Phản biện mạnh nhất … Cần kiểm chứng … Quyết định cùng mentor …
