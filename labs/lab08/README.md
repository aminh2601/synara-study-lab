# Lab 8 — Implement LinUCB

**Thời lượng:** 75 phút · Python · NumPy

## Mục tiêu
Implement disjoint LinUCB and compare with full-history UCB under known time-dependent reward.

## Yêu cầu
1. Start A_a=I and b_a=0. Compute predicted reward, uncertainty = sqrt(xᵀ solve(A,x)), update only chosen arm.
2. Use x=[1,t/(T−1)], true reward means DPS=.85−.55p, FCS=.30+.55p, Real=.55. Add matched Gaussian noise and clip to [0,1].
3. Compare across 20,80,200 steps; test linear and nonlinear reward scenarios, 10 seeds. Tune alpha with same budget for policies.
4. Shuffle progress or use constant x (intercept-only regression) as negative control. Report when LinUCB loses too.

## Gợi ý
np.linalg.solve(A[a], b[a]) and np.linalg.solve(A[a], x); use np.outer(x,x), b[a]+=r*x.

## Kết quả cần nộp
LinUCB implementation with unit test; matched-seed comparison and context-shuffle ablation.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.
