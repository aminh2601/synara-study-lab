# Lab 4 — Numerical stability & metric ranking

**Thời lượng:** 65 phút · Python · NumPy

## Mục tiêu
Viết KL, entropy, FID 1-D và robust ranking; unit test corner cases.

## Yêu cầu
1. Implement normalize(x) với epsilon, chỉ chấp nhận vector không âm, tổng hợp lệ. Tính KL([.8,.2]||[.5,.5]) và chiều ngược.
2. Implement entropy; verify KL(P||P)≈0. Thử q chứa 0 và nhận biết smoothing thay đổi metric.
3. Implement FID 1D với mean/std (ddof=1), assert N≥2. So R=[−1,0,1] và S=[0,1,2].
4. Chuẩn hóa FID và SSIM về high-is-good, kiểm thử constant score, rồi rank candidates. Dùng KL/FCS lab đối chiếu.

## Gợi ý
KL là Σ p*log(p/q); FID 1D dùng squared mean difference + squared std difference. Đừng quên check finite values.

## Kết quả cần nộp
Bốn hàm có unit tests; giải thích rõ KL direction, FID sample-size và high-is-good.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
