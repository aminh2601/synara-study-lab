# Lab 5 — Implement UCB from scratch

**Thời lượng:** 75 phút · Python · stdlib

## Mục tiêu
Xây policy và benchmark stationary rewards bằng matched random seeds.

## Yêu cầu
1. Hoàn thiện select() theo rule unseen arms trước, rồi mean+bonus. Viết test b=0, all unseen, tie.
2. Simulate 300 pulls từ Bernoulli means [.3,.55,.75]. So UCB vs random và ε-greedy (ε=.1).
3. Lặp 20 seeds. Báo average cumulative pseudo-regret, mean reward và pull distribution; plot hoặc in kết quả.
4. Nhân reward ×100 và so selection với beta unchanged / beta×100. Giải thích behavior.

## Gợi ý
Để so policies với matched randomness, tạo trước reward for every time×arm từ seed, rồi quan sát đúng ô được chọn. Oracle regret dùng true mean chứ không reward sample.

## Kết quả cần nộp
Test selector, table of 20-seed mean regret, pull distribution và reward scaling analysis.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
