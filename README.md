# SYNARA Research Lab

Nền tảng UROP bằng tiếng Việt. Mở **Core · Advanced · Hồ sơ** để bắt đầu. Mười buổi cũ và các lab nằm trong ngân sách Core. Lộ trình 10 giờ chỉ là phần đọc nhanh. Không cộng thêm thời gian này.

| Core theo thứ tự | Hướng dẫn | Thực hành | Advanced độc lập sau điều kiện đầu vào | Giờ |
|---|---:|---:|---|---:|
| A1 Toán | 3 | 5 | B1 Regret | 8 |
| A2 Deep learning và CV | 2 | 5 | B2 Thompson sampling | 8 |
| A3 Synthetic data và shift | 2 | 5 | B3 Data valuation | 8 |
| A4 Bandits | 4 | 8 | B4 Reward | 6 |
| A5 SYNARA | 4 | 6 | B5 Thống kê | 6 |
| A6 Tái lập | 3 | 7 | B6 Tổng hợp | 4 |
| A7 Đề xuất | 2 | 4 | | |
| Tổng | 20 | 40 | Tự chọn | 40 |

Có thể nghiên cứu ngay sau Core. Xem [kiểm toán](AUDIT.md), [đối chiếu nguồn](references/TRACE.md), [rubric](labs/ASSESSMENT.md), [protocol](research/protocol.md) và [xác minh](VERIFICATION.md). Không có cam kết xuất bản.

## Cài đặt

Python 3.12, Node 22 hoặc 24, npm, Docker Desktop dùng Linux containers, Chrome để chạy kiểm thử giao diện. Cần mạng cho lần tải dependencies đầu. Mở thư mục bằng VS Code. PowerShell tại gốc repo, chọn interpreter .venv.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci --ignore-scripts
python scripts/setup_numpy.py
docker build --build-arg TORCH=1 -t synara-cpu runner
npm run build
python scripts/study.py
```

Linux/macOS dùng python3.12 -m venv .venv rồi source .venv/bin/activate. Nếu không cần PyTorch bỏ --build-arg TORCH=1. Lệnh build web kiểm tra tài nguyên tĩnh, không tạo bundle chứa backend. SQLite tạo schema phiên bản 1 khi mở, không cần tài khoản cloud. Mở http://localhost:8000/#tracks . Nếu có server khác, đặt $env:LAB_PORT='8018' trước khi chạy rồi dùng http://localhost:8018/#tracks . localStorage tách theo origin. Để thấy tiến độ cũ, dùng lại đúng trình duyệt và cổng cũ sau khi dừng phiên cũ an toàn.

## Học và nộp

1. Mở A1, đọc buổi và mục lý thuyết bổ sung. Dự đoán trước khi mở demo. Kiểm tra câu trả lời, ghi sai lầm và đối chiếu tiêu chí trong rubric.
2. Mở lab. Starter sạch nằm trong website/starters. IDE giữ nháp riêng. Để tiếp tục bài trên đĩa, nhập file .py và dán báo cáo hiện có. IDE không ghi đè labs. Dùng Ctrl+Space trong Ace, Ctrl+Enter chạy, stdin theo dòng. Reset chỉ thay file đang mở sau xác nhận. Pyodide dành cho mã nhẹ tin cậy, NumPy đã cache. Worker không có giới hạn RAM riêng. Dùng Docker cho mã ngoài, Matplotlib và PyTorch. Bấm ảnh để zoom.
3. Chấm bài chạy ví dụ công khai. Nộp bài lưu snapshot, chấm cả case server, cập nhật lịch sử và chỉ đồng bộ nếu đã bật. Điểm từng case bằng nhau, số thực rtol 1e-5, atol 1e-7. Test không chứng minh đúng khoa học. Nhờ mentor đánh giá báo cáo theo 5 tiêu chí, lưu bằng chứng rồi tự đánh dấu. Xem lịch sử và so dòng theo phiên bản trong lab.
4. VS Code thuần vẫn dùng labs/labXX/main.py, submission.md và PROGRESS.md. Chạy python scripts/check_lab.py 5 --isolated. Với mã do chính bạn tin cậy có thể dùng checker NumPy cũ bằng cách bỏ --isolated. Chỉ stage tệp muốn chia sẻ, kiểm git diff --cached rồi git commit. PROGRESS.md là checklist thủ công. Không đưa lời giải, báo cáo chưa công bố hoặc log riêng lên repo công khai.
5. Sao chép research/protocol.md vào private/ để điền. Chạy python research/pilot.py để lấy CSV mô phỏng. Dùng python research/vision.py trong môi trường có torch hoặc nhập vào IDE dưới tên main.py và chạy Docker. Thí nghiệm minh họa không xác nhận bảng của tác giả.

## Colab và GPU

Trong IDE tải Colab .ipynb. Xem mã, gỡ dữ liệu nhạy cảm, chỉ sau đó tự upload tại https://colab.research.google.com . Chọn runtime CPU/GPU tùy tài nguyên. Chạy setup, các cell %%writefile và %run theo thứ tự. Sửa ngay trong cell tương ứng. Notebook tự kiểm torch.cuda.is_available(). Không cấp GPU từ máy chủ. Lab toy không cần download dataset. Với dữ liệu thật xem [nguồn tác giả](https://github.com/A-Kerim/Synthetic-Data-Usability), kiểm điều khoản và split, mount dữ liệu riêng, lưu checksum và phiên bản môi trường. Không dùng test để tính score.

Tải .ipynb kèm output về rồi nhập trong lab. Hỗ trợ round-trip notebook sinh bởi IDE, nối text output vào báo cáo. Nhập thêm CSV/JSON nhỏ làm log. Kiểm lại code trước khi chạy. Notebook khác có thể cần tách magics hoặc sửa đường dẫn. Không thực thi khi import. Hình và binary giữ riêng.

## Cấu hình tùy chọn

.env.example là danh sách biến môi trường, scripts/study.py đọc .env tại thư mục gốc khi chạy trực tiếp (biến môi trường có ưu tiên). Xem [Acceptance](ACCEPTANCE.md). Đặt biến trong tiến trình server hoặc secret manager trước khi khởi động. Không lưu token vào Git hoặc terminal dùng chung.

- Mặc định một người trên loopback. private/study.sqlite lưu tiến độ, báo cáo, snapshot, điểm và audit. Sao lưu bằng SQLite backup trước nâng cấp. Khóa quyền thư mục cho tài khoản chạy dịch vụ. Lần đầu cùng origin lấy synara-study-v1, giữ key cũ. Không tự gán dữ liệu local vào tài khoản GitHub trên máy chung.
- Tạo **GitHub App** với callback http://localhost:8000/callback (đổi theo LAB_ORIGIN), tắt webhook nếu không dùng. Repository permissions chỉ Metadata read và Contents read/write, Account permissions Email addresses read. Cài trên repo nộp bài cá nhân đã chọn. Đặt GITHUB_CLIENT_ID và GITHUB_CLIENT_SECRET. Đăng nhập qua OAuth của App, nhập owner/repo và nhánh tồn tại. Mỗi phiên phải bật sync chủ động. Token chỉ trong RAM server, khởi động lại cần đăng nhập. Thu hồi token từ dashboard, gỡ cài đặt tại GitHub Settings để thu hồi quyền App.
- Mặc định khi bật, mọi lần nộp đổi mã đều đủ điều kiện. Có thể chọn chỉ Accepted. Mỗi snapshot nằm dưới submissions/<id>/labXX/<snapshot>/ trong repo cá nhân độc lập. Không push repo tác giả, fork hoặc repo thuộc người khác. Không sync autosave, báo cáo hay test. Ghi commit qua Git Data API với email chính đã xác minh, không đặt ngày. Nếu protected branch, rate limit hoặc xung đột, kiểm tra quyền và nhánh, đợi rồi thử lại thủ công trong lịch sử. Dùng nhánh riêng khi cần PR. Kiểm tra kỹ mọi .py vì lọc mẫu không phát hiện mọi bí mật.
- Theo [GitHub contribution rules](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference), commit cần email liên kết, repo độc lập, nhánh mặc định hoặc gh-pages và quan hệ đủ điều kiện với repo. Hiển thị hoạt động riêng tư phụ thuộc cài đặt profile. Không bảo đảm contribution graph.
- AI mặc định tắt. Chỉ bật với ENABLE_TUTOR=1, OPENAI_API_KEY và TUTOR_MODEL tương thích Responses API. TUTOR_DAILY_LIMIT mặc định 5 yêu cầu/người/ngày UTC kể cả lỗi, 20.000 ký tự và 850 output tokens/lượt. Cần tài khoản API, có thể tính phí. Kiểm nội dung và xác nhận từng lượt. store=false không bảo đảm zero retention. Điểm AI tham khảo, không sửa điểm test.

## Kiểm thử

```powershell
npm run build
python scripts/check_lab.py --completed --isolated
$env:RUN_DOCKER='1'
$env:RUN_LIMITS='1'
python scripts/test_study.py -v
npm test
```

Để kiểm tra đáp án riêng ở máy mentor đặt RUN_PRIVATE=1 khi đã có reference-solutions/lab01.py … lab10.py. Không phân phối thư mục này. npm test tự mở server test trên 8017 với DB tạm và tắt AI/GitHub. Không chạy khi cổng đó đang dùng. CI cài lại dependency, kiểm tra curriculum, Docker, smoke test và hành trình Chrome.

## Vận hành

Phù hợp máy cá nhân. Sau setup, bài đọc, KaTeX, Ace, NumPy và Docker chạy offline. GitHub, AI và Colab cần mạng. Không phục vụ thư mục gốc bằng HTTP, không public Flask development server hoặc Docker socket. Xem [giới hạn trước triển khai](VERIFICATION.md). Không có tài nguyên trả phí hoặc triển khai đi kèm.
