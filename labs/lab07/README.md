# Lab 7 — Detect drift

**Thời lượng:** 65 phút · Python hoặc website lab

## Mục tiêu
So stationary UCB, SW-UCB, D-UCB khi best arm đổi, dùng cùng seed.

## Yêu cầu
1. Chạy UCB/Drift lab với seed 42 rồi 43. Môi trường drift, 60 pulls, báo regret và selection sau pull 30. Reset giữa policies.
2. Tự implement temporal statistics từ history list với sliding-window w=5,10,20; discount .8,.9,.99. Dùng public formula bonus và unseen condition.
3. So trên stationary environment nữa. Báo mean ± std qua ≥10 seeds, tốc độ thích nghi (tỉ lệ chọn arm FCS sau switch) và trade-off noise.
4. Nếu kết quả không cải thiện ở một setting, giải thích vì sao, không chọn kết quả tốt nhất rồi bỏ phần còn lại.

## Gợi ý
With discount, weight γ**(len(history)-1-i) cho mọi observation, kể cả arm khác arm hiện tại.

## Kết quả cần nộp
Comparison table, plot/arm trace, temporal-statistics code + tests, and limitation of toy dynamic regret.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
