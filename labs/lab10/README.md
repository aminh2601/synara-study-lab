# Capstone — State-aware SYNARA

**Thời lượng:** 100 phút + optional runs · Research · Python/PyTorch optional

## Mục tiêu
Hoàn thành proposal có hypothesis, algorithm, baseline, diagnostic và evaluation protocol có thể bắt đầu chạy.

## Yêu cầu
1. Chọn 1 dataset/pilot subset và classifier nhỏ. Ghi chính xác data split, seed, preprocessing, budget units (optimizer steps), checkpoint rule; giữ test độc lập.
2. Thiết kế early/mid/late checkpoint diagnostic: clone model + optimizer, cùng seed, K updates mỗi arm, đo Δval loss và accuracy. Tạo expected table sample (để trống số chưa đo).
3. Chọn 2–3 methods: corrected UCB, SW/D-UCB, LinUCB. Cô lập reward ablation. Viết pseudo-code hoặc ghép code labs trước thành prototype. Có thể dùng toy synthetic features trước GPU.
4. Đọc paper Table 7 và Table 8, nêu 1 exception và 1 confound. Đề xuất metric, matched budget, 3–5 seeds tối thiểu nếu chạy được. Không fabricate seeds/results.
5. Điền Research Canvas; tự trình bày 90 giây, nêu failure/fallback. Nếu đủ compute thì triển khai mini-run local sau khi xác minh deps/datasets/repo config.

## Gợi ý
Start with diagnostic. If state features do not predict a useful change in arm ranking, choose reward fix or robust UCB instead of increasing model complexity.

## Kết quả cần nộp
Research Canvas / 1-page proposal, experiment matrix, reproducibility checklist, and no unmeasured numerical claims.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.

Điền dataset, model, optimizer_steps_per_action và giữ ít nhất 5 seed khác nhau.
