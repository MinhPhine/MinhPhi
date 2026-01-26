# Hướng Dẫn Test Các Chức Năng

## Bước 1: Cài đặt và Khởi động JSON Server

### 1.1. Cài đặt dependencies (nếu chưa cài)
```bash
cd NNPTUD-S2
npm install
```

### 1.2. Khởi động JSON Server
Mở terminal và chạy lệnh:
```bash
npx json-server --watch db.json --port 3000
```

Bạn sẽ thấy thông báo:
```
\{^_^}/ hi!

Loading db.json
Done

Resources
http://localhost:3000/posts
http://localhost:3000/comments
http://localhost:3000/profile

Home
http://localhost:3000
```

**Lưu ý:** Giữ terminal này mở trong suốt quá trình test.

---

## Bước 2: Mở ứng dụng trong trình duyệt

1. Mở file `test.html` trong trình duyệt (double-click hoặc kéo thả vào trình duyệt)
2. Hoặc mở bằng Live Server nếu có extension VS Code Live Server
3. Mở Developer Tools (F12) để xem Console nếu có lỗi

---

## Bước 3: Test các chức năng

### 📝 TEST 1: Xóa mềm (Soft Delete) cho Posts

**Mục đích:** Kiểm tra xem khi xóa post, nó chỉ đánh dấu `isDeleted: true` chứ không xóa khỏi database.

**Các bước:**
1. Trong bảng Posts, chọn một post bất kỳ (ví dụ: post có ID "1")
2. Click nút **Delete** của post đó
3. **Kết quả mong đợi:**
   - Post vẫn hiển thị trong bảng
   - Post có **gạch ngang** và **màu mờ** (opacity 60%)
   - Mở `db.json` và kiểm tra: post đó có `"isDeleted": true`

**Kiểm tra trong db.json:**
```json
{
  "id": "1",
  "title": "a title",
  "views": 100,
  "isDeleted": true  // ← Đã được thêm vào
}
```

---

### 🔢 TEST 2: ID tự động tăng cho Posts

**Mục đích:** Kiểm tra khi tạo post mới (để trống ID), hệ thống tự động tạo ID = maxId + 1.

**Các bước:**
1. Xem ID lớn nhất hiện tại trong bảng (ví dụ: "7")
2. **Để trống** ô ID (không nhập gì)
3. Nhập:
   - Title: "Test Post Mới"
   - Views: "500"
4. Click nút **Save**
5. **Kết quả mong đợi:**
   - Post mới xuất hiện với ID = "8" (nếu maxId là 7)
   - ID được lưu dạng chuỗi trong database

**Kiểm tra trong db.json:**
```json
{
  "id": "8",  // ← Tự động tạo
  "title": "Test Post Mới",
  "views": "500",
  "isDeleted": false
}
```

---

### ✏️ TEST 3: Cập nhật Post

**Mục đích:** Kiểm tra chức năng Update (khi nhập ID đã tồn tại).

**Các bước:**
1. Nhập ID của một post đã có (ví dụ: "2")
2. Thay đổi Title và Views:
   - Title: "Title đã sửa"
   - Views: "999"
3. Click nút **Save**
4. **Kết quả mong đợi:**
   - Post có ID "2" được cập nhật với thông tin mới
   - Nếu post đó đã bị xóa mềm (`isDeleted: true`), trạng thái xóa mềm vẫn được giữ nguyên

---

### 🎨 TEST 4: Hiển thị Posts đã xóa mềm với gạch ngang

**Mục đích:** Kiểm tra UI hiển thị posts đã xóa mềm.

**Các bước:**
1. Xóa mềm một vài posts (theo TEST 1)
2. Quan sát bảng Posts
3. **Kết quả mong đợi:**
   - Posts có `isDeleted: true` hiển thị với:
     - **Gạch ngang** (text-decoration: line-through)
     - **Độ mờ 60%** (opacity: 0.6)
   - Posts chưa xóa hiển thị bình thường

---

### 💬 TEST 5: CRUD Comments - CREATE

**Mục đích:** Tạo comment mới với ID tự động.

**Các bước:**
1. Trong phần Comments, **để trống** ô ID
2. Nhập:
   - Text: "Đây là comment test"
   - Post ID: "1" (ID của một post đã có)
3. Click nút **Save Comment**
4. **Kết quả mong đợi:**
   - Comment mới xuất hiện trong bảng Comments
   - ID tự động tạo (ví dụ: "3" nếu maxId comment là 2)

---

### 📖 TEST 6: CRUD Comments - READ

**Mục đích:** Kiểm tra hiển thị danh sách comments.

**Các bước:**
1. Mở trang, danh sách comments tự động load
2. **Kết quả mong đợi:**
   - Tất cả comments hiển thị trong bảng
   - Comments đã xóa mềm có gạch ngang và mờ

---

### ✏️ TEST 7: CRUD Comments - UPDATE

**Mục đích:** Cập nhật comment đã có.

**Các bước:**
1. Nhập ID của comment đã có (ví dụ: "1")
2. Thay đổi Text và Post ID:
   - Text: "Comment đã được sửa"
   - Post ID: "2"
3. Click nút **Save Comment**
4. **Kết quả mong đợi:**
   - Comment được cập nhật với thông tin mới
   - Trạng thái `isDeleted` được giữ nguyên

---

### 🗑️ TEST 8: CRUD Comments - DELETE (Soft Delete)

**Mục đích:** Xóa mềm comment.

**Các bước:**
1. Trong bảng Comments, chọn một comment
2. Click nút **Delete** của comment đó
3. **Kết quả mong đợi:**
   - Comment vẫn hiển thị với gạch ngang và mờ
   - Trong `db.json`, comment có `"isDeleted": true`

---

## Bước 4: Kiểm tra Database (db.json)

Sau khi test, mở file `db.json` để xác nhận:

1. **Posts đã xóa mềm** có `"isDeleted": true`
2. **Posts mới tạo** có ID tự động tăng (dạng chuỗi)
3. **Comments** có đầy đủ CRUD và `isDeleted` khi bị xóa

**Ví dụ db.json sau khi test:**
```json
{
  "posts": [
    {
      "id": "1",
      "title": "a title",
      "views": 100,
      "isDeleted": true  // ← Đã xóa mềm
    },
    {
      "id": "8",
      "title": "Test Post Mới",
      "views": "500",
      "isDeleted": false  // ← Post mới tạo
    }
  ],
  "comments": [
    {
      "id": "1",
      "text": "Comment đã được sửa",
      "postId": "2",
      "isDeleted": false
    },
    {
      "id": "3",
      "text": "Đây là comment test",
      "postId": "1",
      "isDeleted": false
    }
  ]
}
```

---

## Checklist Test

- [ ] Test 1: Xóa mềm Posts - Post vẫn hiển thị với gạch ngang
- [ ] Test 2: ID tự động tăng Posts - Tạo mới không nhập ID, ID tự động = maxId + 1
- [ ] Test 3: Cập nhật Post - Nhập ID đã có, cập nhật thành công
- [ ] Test 4: Hiển thị posts xóa mềm - Có gạch ngang và mờ
- [ ] Test 5: CREATE Comments - Tạo comment mới với ID tự động
- [ ] Test 6: READ Comments - Hiển thị danh sách comments
- [ ] Test 7: UPDATE Comments - Cập nhật comment thành công
- [ ] Test 8: DELETE Comments - Xóa mềm comment, vẫn hiển thị với gạch ngang

---

## Lưu ý khi Test

1. **Luôn giữ JSON Server chạy** trong terminal khi test
2. **Mở Developer Tools (F12)** để xem lỗi nếu có
3. **Kiểm tra Console** nếu có lỗi JavaScript
4. **Refresh trang** nếu dữ liệu không cập nhật
5. **Kiểm tra Network tab** trong DevTools để xem các request API

---

## Xử lý lỗi thường gặp

### Lỗi: "Failed to fetch" hoặc "Network error"
- **Nguyên nhân:** JSON Server chưa chạy hoặc đã tắt
- **Giải pháp:** Khởi động lại `npx json-server --watch db.json --port 3000`

### Lỗi: "Cannot read property 'innerHTML' of null"
- **Nguyên nhân:** HTML chưa load xong khi JavaScript chạy
- **Giải pháp:** Đảm bảo script được load sau khi DOM sẵn sàng

### Dữ liệu không hiển thị
- **Giải pháp:** Refresh trang (F5) hoặc kiểm tra Console để xem lỗi

---

Chúc bạn test thành công! 🎉
