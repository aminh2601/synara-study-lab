# Phiếu đánh giá chung cho Lab 01–10

Chọn mô-đun trong #tracks, đọc mục tiêu, điều kiện đầu vào và giới hạn giờ. Làm theo README của lab. Trước khi đánh dấu bài giảng, tự suy ra một công thức, tính một ví dụ mới, trả lời câu hỏi không nhìn đáp án và giải thích một trường hợp thất bại.

Gợi ý 1 sau lần thử đầu tiên. Viết shape và miền giá trị của từng biến. Gợi ý 2 dùng một ví dụ hai mẫu tính tay rồi đọc Gợi ý trong README. Gợi ý 3 so từng bước với bất biến sau.

| Lab | Bất biến cần giải thích | Thử thách phản ví dụ |
|---|---|---|
|01|Gradient có shape của w|Logit bão hòa|
|02|Đổi thứ tự tâm không đổi min|Hai mode xa|
|03|Một vòng stratified phủ đủ pool|Prompt trùng sau render|
|04|KL(p,p)=0|Mẫu số bằng 0|
|05|Tổng counts bằng số lượt|Tie và arm chưa thăm|
|06|Mỗi lớp đủ mẫu trả k id|Hai loader trùng nhau|
|07|Tuổi tính trên đồng hồ chung|Arm biến mất khỏi cửa sổ|
|08|A đối xứng sau update|Feature đồng tuyến|
|09|Horizon 0 trả 0|Đổi γ qua điểm hòa|
|10|Cùng ngân sách theo step|Loader cuối thiếu batch|

Nộp main.py, file phụ, submission.md và log theo research/protocol.md §§5–10. Ghi dự đoán trước chạy, kết quả thực, lệnh, seed, phiên bản, bảng sai lệch, nguyên nhân có thể và phép thử tiếp theo. Nếu chưa chạy ghi chưa chạy.

Mentor chấm từng mục 0 (thiếu), 10 (có nhưng chưa kiểm chứng), 20 (đủ bằng chứng và giải thích). Năm mục là suy dẫn và code, phương pháp và baseline, tính hợp lệ của đối chứng, tái lập từ log, diễn giải bao gồm kết quả âm. Hoàn tất khi ≥80/100 và không mục nào 0. Nếu test leakage phải tách lại và đánh giá lại. Điểm judge chỉ phản ánh test lập trình.
