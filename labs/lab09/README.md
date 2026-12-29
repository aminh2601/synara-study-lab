# Lab 9 — Dynamic programming for curriculum

**Thời lượng:** 65 phút · Python · stdlib

## Mục tiêu
Compute optimal two-step policy and extend to a 3-state finite horizon problem.

## Yêu cầu
1. Implement backward induction over states/decisions. Use toy initial A/B decision and second-step Real rewards.
2. Calculate Q(s0,A), Q(s0,B) for gamma ∈{0,.2,.5,.9,1}; solve threshold when B preferred.
3. Extend with a third action “skip” r=0 or changed budget; show exact Bellman values. Compare to greedy immediate reward.
4. Map each toy element back to SYNARA and propose an empirical delayed benefit test with cloned checkpoints.

## Gợi ý
Terminal remaining=0 or no actions gives V=0. Q=r+γV(next,remaining−1). Compare .04 vs .01+.1γ: tie at .3.

## Kết quả cần nộp
Bellman table, gamma threshold and a short explanation of delayed utility vs immediate reward.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
