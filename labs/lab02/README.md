# Lab 2 — Feature space & class prototypes

**Thời lượng:** 60 phút · Python · NumPy

## Mục tiêu
Tái hiện failure của một centroid và chọn sample bằng multi-prototype.

## Yêu cầu
1. Tạo class bimodal real gồm 2 clusters và synthetic 2-D candidates. Plot hoặc in tọa độ.
2. Tính L2 tới global prototype, tới nearest of two cluster centers, cosine similarity; xử lý zero-norm.
3. So top-2 của mỗi metric và kiểm tra các mẫu nằm ở hai modes. Kể cả các feature được tổng hợp khác nhau, phải giữ cùng candidates.
4. Giải thích khi nào class-level similarity có thể bỏ các class hiếm; đề xuất scoring multi-prototype hợp lý.

## Gợi ý
np.linalg.norm(S-center,axis=1); tạo S[:,None,:]−centers[None,:,:] và lấy min qua centers.

## Kết quả cần nộp
Hai rankings và giải thích midpoint vs cluster mode; tính đúng dimensionality CNN.

Sửa `main.py` và ghi kết quả vào `submission.md`. Chạy thử trước khi commit.

Đặt tên hai vector khoảng cách L2 theo thứ tự S là single (global) và nearest (cụm gần nhất).
