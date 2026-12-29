# SYNARA Study Lab

Khóa học tự học về SYNARA, synthetic-data training, multi-armed bandits, contextual bandits và nghiên cứu mở rộng. Bản local được xuất từ website ngày 29/12/2026; nội dung website tương ứng với phiên bản 3.

## 1. Bắt đầu trên Windows / VS Code

1. Giải nén ZIP, mở **thư mục synara-study-lab** bằng VS Code (File → Open Folder).
2. Mở Terminal (PowerShell) trong VS Code, tạo môi trường Python:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Nếu máy dùng lệnh `python` thay cho `py`, dùng `python -m venv .venv`. Chọn interpreter .venv trong VS Code nếu có Python extension.

### Mở IDE

```powershell
.\.venv\Scripts\python.exe scripts/study.py
```

Mở http://localhost:8000 → chọn Lab. Ctrl+Enter chạy Python trên máy với quyền tài khoản hiện tại, giới hạn 20 giây. Chỉ chạy code tin cậy. Không public server. Nếu cần GPU, sao chép code sang Colab, chọn runtime GPU rồi chuyển phần cần kiểm thử về IDE.

## 2. Chấm và nộp

Chấm bài chạy test Python trong scripts/check_lab.py. Lab 2 kiểm tra single và nearest, lab 3 kiểm tra random_samples và stratified_samples, lab 10 kiểm tra manifest. Các lab khác kiểm tra hàm cốt lõi. Xem yêu cầu trong labs/labXX/README.md và tự đối chiếu báo cáo. Test không xác nhận toàn bộ bài.

## 3. GitHub

Nộp & push GitHub chạy lại test rồi ghi main.py, submission.md và PROGRESS.md, commit khi có thay đổi và push main lên origin. Git cần đăng nhập và email commit cần liên kết GitHub. Push cũng gửi các commit local đang chờ trên main. Nếu mất mạng, nộp lại sau. Không ghi đè file đang sửa ngoài IDE. Bản nháp lưu riêng theo trình duyệt, ưu tiên hơn file trên đĩa. Đánh dấu cục bộ không nộp bài.

## 4. Research

`research/experiment-plan.md` là template nghiên cứu; chỉ ghi số liệu đo thật, lưu config/split/seeds và commit của code. Bài lab là mô phỏng học tập, không phải kết quả tái lập SYNARA gốc. PDF được cung cấp riêng, không đóng gói vào đây; link và mô tả snapshot xem [references/SOURCES.md](references/SOURCES.md).

**Lưu ý tiến độ:** website dùng localStorage theo trình duyệt và origin. Tiến độ hiện có trên website online không tự chuyển sang localhost/GitHub; PROGRESS.md dùng để theo dõi qua commit. Website online không bị thay đổi bởi gói này.
