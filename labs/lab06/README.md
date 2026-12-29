# Lab 6 — Score, rank, trace SYNARA

**Thời lượng:** 75 phút · Python · NumPy

## Mục tiêu
Tạo simplified two-score dataset, chọn per-class top-N và test switch logic.

## Yêu cầu
1. Tạo rows với id, class, 4 giả lập distances và KL; compute Ψ/Φ có epsilon denominators, lưu score direction.
2. Top-2/class theo Ψ và Φ. Report class counts, overlap, Jaccard; so raw average vs normalized mixing.
3. Viết selector warmup và patience trace với fixed validation sequence; log arm dùng và next arm. So > và >=; reset sau switch.
4. Đối chiếu với repo train.py/dataset.py (bài 13). Đây là mô phỏng pipeline score, không tính FID ảnh thật.

## Gợi ý
Group by real class, sort by selected score descending. Tính same id overlaps. Với patience, log arm hiện tại trước thay đổi current.

## Kết quả cần nộp
Score table, subset overlap, trace paper-style patience behavior và unit tests.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
