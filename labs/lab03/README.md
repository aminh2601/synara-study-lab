# Lab 3 — Prompt distribution audit

**Thời lượng:** 50 phút · Python · no GPU

## Mục tiêu
Tạo metadata synthetic có thể tái lập và so random sampling với stratified attributes.

## Yêu cầu
1. Chọn một class và ít nhất 3 thuộc tính. Tạo Cartesian product chỉ gồm các tổ hợp hợp lý.
2. Sinh 60 prompts random seed cố định và tập stratified cùng số lượng. Đếm unique combinations và duplicate rate.
3. Dùng prompt builder thử 5 tổ hợp; ghi lại nhãn, seed, generator config dự kiến. Không cần sinh ảnh thật.
4. Thiết kế filter kiểm tra label fidelity và duplicate image nếu sau đó sinh offline.

## Gợi ý
random.choices(pool,k=len(pool)) vs random.sample(pool,len(pool)); coverage=len(set(samples))/len(pool). Có thể split true train theo class.

## Kết quả cần nộp
Metadata 60 mẫu (có thể CSV), coverage comparison và discussion hạn chế random attribute sampling.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.

Tạo random_samples và stratified_samples, mỗi biến chứa 60 bộ ba thuộc tính từ pool.
