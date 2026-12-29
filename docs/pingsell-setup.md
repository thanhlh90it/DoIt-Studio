# Cài PingSell cho doitstudio.tech

Làm một lần, khoảng 15 phút. Xong bước 1 là gửi được key để ra mắt, các bước sau quyết định bạn có được báo khi có khách hay không.

## 1. Tạo cửa hàng và lấy key

1. Tạo một cửa hàng mới tên **DoIT Studio**, tách khỏi các cửa hàng đang bán, để khách coaching không lẫn với khách mua hàng.
2. Vào **Kênh mạng xã hội / Tích hợp**, mở phần khung chat trên website.
3. Bật **Bật widget**, rồi điền:
   - **Màu chủ đạo:** `#2563EB`
   - Vị trí: **Bên phải**
   - **Lời chào** (tối đa 200 ký tự):

     ```
     Chào bạn, mình là Thành. Bạn đang muốn AI giúp việc gì? Kể mình nghe một việc cụ thể nhé. Nếu tiện, để lại số Zalo hoặc email để mình nhắn lại.
     ```

   - **Kênh hiển thị:** kênh web. Chỉ bật Zalo nếu bạn đồng ý để số Zalo hiện công khai trên trang.
4. Bấm **Lưu cấu hình widget**, xem **Mã nhúng** và gửi lại phần `data-store-key="pk_..."`. Key này công khai, gửi qua chat được. Không cần dán mã nhúng vào đâu, trang đã có sẵn chỗ.

## 2. Bật và tắt các mục trong Tự động hóa

| Mục | Đặt | Vì sao |
|---|---|---|
| Bật Automation | Bật | |
| Nhận diện số điện thoại | Bật | Báo bạn khi khách gửi riêng một số, hoặc viết "sđt 0912...", "liên hệ 0912..." |
| Trả lời câu hỏi thường gặp | Bật | Dùng các quy tắc ở bước 3 |
| Tra cứu sản phẩm | **Tắt** | PingSell xét mục này trước câu hỏi thường gặp, để bật thì bot có thể trả lời giá và tồn kho |
| Nhận diện địa chỉ | Tắt | Không giao hàng |

**Khi khách muốn chốt đơn**, dán câu này. Đây là câu khách nhận trong khung chat sau khi để lại số hoặc đăng ký:

```
Mình nhận được rồi, cảm ơn bạn. Mình sẽ đọc và nhắn lại. Nếu bạn chưa để lại số Zalo hoặc email thì gửi giúp mình ngay tại đây nhé.
```

**Khi khách cần nhân viên hỗ trợ**, dán câu này:

```
Câu này để mình trả lời trực tiếp cho chính xác. Nếu bạn chưa để lại số Zalo hoặc email thì gửi giúp mình ngay tại đây nhé.
```

## 3. Thêm quy tắc

Mỗi cụm từ một dòng. PingSell phân biệt có dấu và không dấu, nên mỗi cụm đều có cả hai kiểu.

### Quy tắc báo có khách: đăng ký (bắt buộc)

- **Loại quy tắc:** Nhận diện chốt đơn
- **Tên quy tắc:** Đăng ký coaching
- **Cụm từ:**

  ```
  đăng ký coaching
  dang ky coaching
  đăng ký học
  dang ky hoc
  gặp Thành
  gap Thanh
  nói chuyện với Thành
  noi chuyen voi Thanh
  ```

Form trên web luôn gửi tin bắt đầu bằng "Đăng ký coaching". Thiếu quy tắc này thì khách chỉ để lại email sẽ không tạo thông báo cho bạn.

### Quy tắc báo có khách: để lại liên hệ (bắt buộc)

Khách hay viết "zalo mình 0912...", PingSell không tự nhận ra kiểu này nếu thiếu quy tắc.

- **Loại quy tắc:** Nhận diện chốt đơn
- **Tên quy tắc:** Để lại liên hệ
- **Cụm từ:**

  ```
  zalo
  số mình
  so minh
  số của mình
  so cua minh
  số em
  so em
  số anh
  so anh
  số chị
  so chi
  email mình
  email của mình
  email cua minh
  gmail com
  yahoo com
  outlook com
  hotmail com
  icloud com
  ```

Vẫn có kiểu viết lọt lưới, ví dụ "0912345678 nhé" hoặc email tên miền công ty. Những tin đó **không có thông báo**, chỉ nằm trong Inbox ở trạng thái chờ nhân viên, nên mỗi ngày bạn mở Inbox xem một lần.

### Năm câu hỏi thường gặp

**Loại quy tắc** của cả năm là **Câu hỏi thường gặp**.

**Học phí**

```
học phí
hoc phi
giá bao nhiêu
gia bao nhieu
bao nhiêu tiền
bao nhieu tien
chi phí
chi phi
```

```
Học phí tuỳ vào việc bạn muốn học và cách học phù hợp, nên mình cần nghe bạn kể trước rồi mới báo được. Bạn đang muốn AI giúp việc gì?
```

**Không rành công nghệ**

```
không biết công nghệ
khong biet cong nghe
không rành công nghệ
khong ranh cong nghe
người mới
nguoi moi
chưa biết gì
chua biet gi
```

```
Học được bạn nhé. Bạn nhắn tin và gõ được văn bản là dùng được AI. Mình đi từ việc của bạn, không đi từ thuật ngữ. Hằng ngày việc nào tốn thời gian của bạn nhất?
```

**Cần chuẩn bị gì**

```
chuẩn bị gì
chuan bi gi
cần gì để học
can gi de hoc
cần mua gì
can mua gi
```

```
Bạn cần một máy tính hoặc điện thoại có mạng, và một việc bạn muốn làm nhanh hơn. Chưa có tài khoản AI cũng không sao. Bạn định dùng cho việc gì trước?
```

**Học cho công ty hoặc nhóm**

```
cho công ty
cho cong ty
cho nhóm
cho nhom
doanh nghiệp
doanh nghiep
training
đào tạo
dao tao
```

```
Mình có nhận training cho nhóm và công ty, theo việc thật của cả nhóm. Bạn cho mình biết nhóm khoảng mấy người và đang làm mảng nào nhé?
```

**Học thế nào**

```
học thế nào
hoc the nao
học như nào
hoc nhu nao
học online
hoc online
lịch học
lich hoc
```

```
Cách học và lịch học mình với bạn thống nhất sau khi mình hiểu bạn cần gì. Bạn kể một việc muốn AI giúp, kèm số Zalo hoặc email, mình nhắn lại để trao đổi kỹ hơn nhé.
```

## 4. Bật báo tin

1. Trong **Tự động hóa**, phần **Telegram**: dán token bot và mã chat, bấm gửi thử, thấy tin tới thì mới bật.
2. Hoặc cài ứng dụng PingSell trên điện thoại và cho phép thông báo.

Nên dùng ít nhất một trong hai. Form trên web không hứa thời gian trả lời, nhưng khách nhắn xong mà lâu không thấy gì thường sẽ đi tìm chỗ khác.

## 5. Kiểm tra trước khi ra mắt

Sau khi key đã gắn vào trang, thử bốn lần. Cả bốn phải có trong Inbox và phải có thông báo.

1. Gửi form ở trang Coaching, để số điện thoại.
2. Gửi form ở trang Coaching, để email.
3. Trong khung chat, nhắn "zalo mình 0912345678".
4. Trong khung chat, nhắn một địa chỉ Gmail.
