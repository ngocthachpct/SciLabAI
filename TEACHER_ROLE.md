# Cấp quyền giáo viên

Trang tạo bài và API chấm điểm yêu cầu Clerk `publicMetadata.role` bằng `teacher`.

Trong Clerk Dashboard, mở Users, chọn tài khoản giáo viên, sửa Public metadata thành:

```json
{"role":"teacher"}
```

Người dùng cần đăng xuất/đăng nhập lại để phiên Clerk nhận metadata mới. Học sinh không cần role này để mở bài được giao, nộp câu trả lời hoặc xem điểm của chính mình.
