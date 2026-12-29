# SYNARA Research Lab · kiểm toán trước triển khai

Đã fetch origin aminh2601/synara-study-lab, HEAD main 553e144, cây sạch, một commit. Giữ lịch sử và tệp cá nhân.

- README, PROGRESS, .vscode, requirements, .gitignore, references, research và CI hỗ trợ học cục bộ. CI kiểm tra cú pháp và chạy bài đánh dấu. Không thấy lời giải trong reference-solutions (thư mục trống, bị Git bỏ qua).
- lectures/01–10 là tóm tắt. website/{course,lessons,enrichment,formula-map,math,app,editor}, HTML/CSS và KaTeX local chứa bài đầy đủ, quiz, mô phỏng, hash routes, synara-study-v1. Các buổi cũ cộng 600 phút lý thuyết. Giữ như đường đọc nhanh bên trong Core.
- labs/01–10 có README, main, submission. scripts/check_lab kiểm tra hợp đồng nhỏ. study chạy Python trên host, ghi file và push main. test_study kiểm tra cả push qua repo tạm. Không dùng đường này cho máy chủ nhiều người.
- Đã đọc bản tác giả do người học cung cấp (48 trang, SHA256 b4a0e227ec0a804dca9a13cc247277c7d03da30b06773a9c0f17cb9b064cc123), đối chiếu arXiv:2412.05466v1 (26 trang) và HEAD A-Kerim/Synthetic-Data-Usability 7ab419a. Chưa xác nhận bản xuất bản cuối. Algorithm 2 chọn ngẫu nhiên rồi đổi khi vượt patience, train.py chọn mỗi epoch. Bảng ablation là 8 trong PDF, 5 trong v1. Không đóng gói PDF, dữ liệu hoặc mã tác giả.

## Thứ tự và điều kiện kiểm tra

1. Khóa lịch 20+40 và 40 tự chọn. Đối chiếu phương trình, tạo bài thực hành, rubric và hồ sơ nghiên cứu.
2. Tách runner, judge, SQLite, OAuth/sync và tutor khỏi giao diện. Kiểm tra cô lập, hạn mức, lịch sử và nhánh lỗi.
3. Nối dashboard, IDE và notebook với route cũ. Kiểm tra Unicode, KaTeX, màn hình nhỏ, luồng học và CI.
4. Kiểm tra diff, giấy phép và bí mật trước khi giao. Không triển khai. Phân biệt kiểm thử giả lập với dịch vụ thật.
