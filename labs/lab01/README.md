# Lab 1 — Train một classifier toy

**Thời lượng:** 50 phút · Python · NumPy

## Mục tiêu
Tự triển khai logistic regression và chứng minh cùng một batch có thể hữu ích khác nhau theo checkpoint.

## Yêu cầu
1. Tạo 2-D toy binary dataset với NumPy RNG seed 42. Real và synthetic có hai feature distributions khác nhau; giữ riêng 200 real validation samples.
2. Hoàn thiện sigmoid, BCE, gradient và train_step trong starter. Check gradient bằng finite difference: (L(w+εe_j)−L(w−εe_j))/(2ε).
3. Chọn hai synthetic distributions A/B; clone cùng w rồi cập nhật một lần bằng mỗi nguồn. Log Δ real-validation loss tại epoch 0, 5, 15.
4. Giữ learning rate và số batch bằng nhau. Vẽ hoặc in bảng checkpoint × data group. Giải thích vì sao absolute accuracy có thể misattribute credit.

## Gợi ý
Với z=Xw, đạo hàm BCE theo z là p−y. Nhân Xᵀ rồi chia n. Clone w, không tiếp tục dùng model đã train bằng arm A để đo arm B.

## Kết quả cần nộp
Bảng 3 checkpoints × 2 arms, gradient check, 3 câu interpretation. Không cần hai arm đảo thứ tự trong mọi seed.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
