# Theo dõi một quyết định · bản 48 trang và commit 7ab419a

Nguồn và checksum ở AUDIT.md. Tên hàm bên dưới thuộc https://github.com/A-Kerim/Synthetic-Data-Usability/tree/7ab419aab8cfdd2869e1708c65992fd2e2ea1910 . Không suy ngược tham số từ điểm test.

## Ngoại tuyến

Algorithm 1 → thuộc tính → prompt → Stable Diffusion v2 → ảnh S. Snapshot phân phối liên kết dataset. Không tìm thấy script đầy đủ tái sinh prompt và ảnh. Lưu model revision, prompt, seed và quyết định loại ảnh khi tự tạo. R là ảnh thật. Giữ R_test ngoài cả việc fit extractor, tâm lớp và chọn policy.

(1) đo khoảng cách từ embedding ảnh tới trung bình thật. Với L2, càng nhỏ càng gần. (2) entropy −Σp log p đo bất định phân phối p trên ảnh, dùng log tự nhiên thì hai ảnh đều nhau cho log 2. (3) trộn hai thành phần bằng trọng số α(t) ở thời điểm t. Nếu tối đa hóa khoảng cách dương sẽ ưu tiên ảnh xa. Đổi dấu là lựa chọn mô phỏng cần khai báo. Không thấy lịch α tương ứng trong train.py.

§3.3 → metrics_calculations/R01_UsabilityScore.py → utils.py::per_img_scores_ours. U là cặp (Ψ, Φ). calculate_fid_score_ours sao chép thống kê rồi thêm ảnh vào phía fake. Gọi d1,d2,d3,d4 là kết quả lần lượt với cùng lớp thật, khác lớp thật, cùng lớp tổng hợp và khác lớp tổng hợp. Code dùng Ψ=(d3+d4)/(d1+d2). Không diễn giải FID một ảnh như ước lượng hiệp phương sai đáng tin. Kiểm số mẫu tích lũy, layer 192 chiều, số hữu hạn và mẫu số. Lab 04 thay bằng Gaussian một chiều. Lab 06 nhận sẵn d.

(4) với p là vector trung bình VGG16 thật trong lớp đã chuẩn hóa, q là vector ảnh tổng hợp đã chuẩn hóa, Φ=1/Σpⱼ log(pⱼ/qⱼ). utils.kl_divergence cộng 10⁻¹⁰ trước khi chia tổng. Điều đó không chặn nghịch đảo của KL bằng 0. Kiểm tra đặc trưng âm. Với p=(0,5;0,5), q=(0,8;0,2), KL=0,5 log(0,25/0,16)≈0,2231. So với cosine nếu không có diễn giải xác suất.

dataset.py:274–383 → get_top_n_paths_per_class nhóm theo thư mục cha, sort giảm rồi lấy k đầu. train_syntheticAst_real tạo Subset theo từng metric, DataLoader xáo trộn. Ví dụ CIFAR chia số ảnh cho 10×2×số metric rồi lấy phần nguyên. Kiểm từng nhánh, lớp thiếu và giao hai tập. Không giả định hai loader rời nhau.

## Trong vòng học

A01_Main_allExps.py → train.setup_env (batch_size 8 trong file, optimizer tùy nhánh) → train.train:422–474 → select_loader → forward → loss.backward → optimizer.step → valid_accuracy trên ảnh thật → update_rewards → lưu bản sao tốt nhất → test.py. Theo dõi cả model cuối và best. Đường dẫn HPC cần cấu hình lại.

(5) N là tổng lượt, n là số lượt arm, S là tổng reward của arm. Sau khởi động, chỉ số S/(n+ε)+β√(log N/(n+ε)), ε=10⁻⁵, β=2. Với N=4,n=2,S=1,2 được ≈2,265. Code dùng 100*correct // total nên 801/1000 và 809/1000 cùng cho 80. Khi nhân reward 100 cần nhân β 100 để giữ thứ hạng trước làm tròn.

Algorithm 2 dòng 17, 30–32 chọn ngẫu nhiên ban đầu, chỉ gọi lại khi counter > patience, không ghi reset tại switch. train.py:411–420 khởi động theo total_counts. Dòng 436 gọi mỗi epoch. Dòng 468 dùng >= và reset, best_loader_index chỉ đi vào log. Với hai arm, patience 2, bắt đầu 0 và accuracy 60,61,61,61,61 thì paper giữ 0 trong 5 epoch, code chọn 1 ở epoch hai. total_counts có thể vượt số arm trước lần gọi đầu của paper. Kiểm tra starvation. Tách biến thể reset hoặc ép thăm mọi arm thành ablation.

## Đọc kết quả

Bảng 6 fine-tune nửa SP, caption nói sáu kiến trúc, kiểm số cột thực. Bảng 7 Car Accidents AlexNet U=75%, joint=68%, nhưng Swin U=73%, joint=76%. Bảng 8 AlexNet hai arm=80%, DPS=67%, FCS=71%. Đây là số tác giả báo cáo theo từng giao thức, không phải lần chạy tại đây. Đối chiếu §4.7 với §4.8 trước khi giải thích 75 và 80. Không suy ra ý nghĩa thống kê. §4.3 còn tham chiếu Table ??. Bản https://arxiv.org/abs/2412.05466v1 có đánh số khác.

Đầu ra bắt buộc là bảng epoch, checkpoint trước/sau, loader thực, loader ghi log, reward, n, S, counter, validation queries và optimizer steps. Gắn nhãn từng nhận định bằng PDF, code, suy luận, mô phỏng hoặc giả thuyết.
