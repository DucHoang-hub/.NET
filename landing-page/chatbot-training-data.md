# 📋 CHATBOT TRAINING DATA - Frest Landing Page Web Application
# Dữ liệu huấn luyện AI Chatbot cho website FrestLandingPage
# Ngày tạo: 2026-04-04

---

## 1. TỔNG QUAN VỀ WEBSITE (Website Overview)

### Tên dự án: FrestLandingPage
### Loại dự án: Admin Dashboard & eCommerce Landing Page
### Công nghệ sử dụng:
- **Framework**: ASP.NET Core MVC (.NET 10.0)
- **Ngôn ngữ**: C#
- **Database**: SQL Server (MSSQL Express)
- **ORM**: Entity Framework Core 10.0.2
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (Vanilla)
- **Font**: Inter (Google Fonts)
- **Icons**: Font Awesome 6.5.1
- **Razor View Engine**: Razor Runtime Compilation

### Tác giả: Nguyen_Long & Hoang_Duc

### Mô tả:
Frest là một Admin Dashboard Template hiện đại, thân thiện với nhà phát triển và có khả năng tùy biến cao. Website bao gồm Landing Page công khai và hệ thống Admin Panel với các tính năng eCommerce, quản lý hóa đơn, logistics, email, calendar, kanban board, và quản lý người dùng.

---

## 2. CẤU TRÚC WEBSITE (Site Structure)

### 2.1. Các trang công khai (Public/Front Pages):

| Trang | URL | Mô tả |
|-------|-----|--------|
| Landing Page (Trang chủ) | `/` hoặc `/Home/Index` | Trang chủ giới thiệu sản phẩm/dịch vụ |
| Pricing | `/Home/Pricing` | Trang bảng giá các gói dịch vụ |
| Login | `/Account/Login` | Trang đăng nhập |
| Register | `/Account/Register` | Trang đăng ký tài khoản |
| Forgot Password | `/Account/ForgotPassword` | Trang quên mật khẩu |
| Reset Password | `/Account/ResetPassword` | Trang đặt lại mật khẩu |

### 2.2. Các trang Admin (Admin Panel):

| Trang | URL | Mô tả |
|-------|-----|--------|
| Dashboard | `/Dashboard` | Trang tổng quan quản trị (Analytics, eCommerce) |
| Email | `/Email` | Quản lý email |
| Calendar | `/Calendar` | Lịch công việc |
| Kanban Board | `/Kanban` | Bảng quản lý công việc Kanban |
| Shop | `/Shop` | Cửa hàng - hiển thị sản phẩm dạng lưới |
| Product List | `/Shop/ProductList` | Danh sách sản phẩm dạng bảng |
| Add Product | `/Shop/AddProduct` | Thêm sản phẩm mới |
| Wishlist | `/Shop/Wishlist` | Danh sách yêu thích |
| Cart | `/Shop/Cart` | Giỏ hàng |
| Checkout | `/Shop/CheckOut` | Thanh toán |
| Invoice List | `/Invoice` hoặc `/Invoice/List` | Danh sách hóa đơn |
| Invoice Detail | `/Invoice/Detail/{id}` | Chi tiết hóa đơn |
| Invoice Add | `/Invoice/Add` | Tạo hóa đơn mới |
| Logistics Dashboard | `/Logistics/Dashboard` | Dashboard logistics |
| Logistics Fleet | `/Logistics/Fleet` | Theo dõi đội xe |

---

## 3. TÍNH NĂNG CHI TIẾT (Detailed Features)

### 3.1. Landing Page (Trang chủ `/`)

#### Hero Section:
- Giới thiệu tổng quan về Frest Admin Template
- Nút CTA (Call-to-Action) "Admin Dashboard" và "Download"

#### Features Section (6 tính năng chính):
1. **Quality Code** - Cấu trúc code dễ hiểu, dễ sử dụng
2. **Continuous Updates** - Cập nhật miễn phí trong 12 tháng tiếp theo
3. **Starter-Kit** - Bắt đầu nhanh chóng mà không cần loại bỏ tính năng thừa
4. **API Ready** - Chỉ cần thay đổi endpoint để tải dữ liệu riêng
5. **Excellent Support** - Hỗ trợ xuất sắc với tài liệu chi tiết
6. **Well Documented** - Tài liệu hướng dẫn dễ hiểu

#### Testimonials (Đánh giá khách hàng):
- Cecilia Payne - CEO of Airbnb
- Eugenia Moore - Founder of Hubspot
- Curtis Fletcher - Design Lead at Dribbble
- Sara Smith - Founder of Continental

#### Team Section (Đội ngũ):
- Sophie Gilbert - Project Manager
- Paul Miles - UI Designer
- Nannie Ford - Development Lead
- Chris Watkins - Marketing Manager

#### Pricing (Bảng giá tại Landing Page):
| Gói | Giá/tháng | Giá/năm | Tính năng |
|-----|-----------|---------|-----------|
| Basic | $0 | $0 | Timeline, Basic search, Live chat widget, Email marketing, Custom Forms, Traffic analytics, Basic Support |
| Team (Phổ biến) | $49 | $44 | Everything in basic + Timeline with database, Advanced search, Marketing automation, Advanced chatbot, Campaign management, Collaboration tools |
| Enterprise | $99 | $89 | Everything in premium + Timeline with database, Fuzzy search, A/B testing sandbox, Custom permissions, Social media automation, Sales automation tools |

#### Stats (Thống kê):
- 7100+ Support Tickets Resolved
- 50000+ Join creatives community
- 4.8/5 Highly Rated Products
- 100% Money Back Guarantee

#### FAQ Section (Câu hỏi thường gặp):
1. **"Do you charge for each upgrade?"** → Không! Chúng tôi không thu phí nâng cấp. Đội ngũ kỹ thuật liên tục cải tiến và phát hành tính năng mới.
2. **"Do I need to purchase a license for each website?"** → Có, mỗi website cần license riêng. Tuy nhiên có thể dùng cùng license trên các môi trường khác nhau (dev, staging, production) cho cùng 1 website.
3. **"What is regular license?"** → License thông thường cho phép sử dụng cho 1 sản phẩm cuối, người dùng cuối sử dụng miễn phí.
4. **"What is extended license?"** → License mở rộng cho phép thu phí từ người dùng cuối, thường dùng cho ứng dụng SaaS.
5. **"Which license is applicable for SASS application?"** → Cần extended license cho ứng dụng SaaS.
6. **"How long do I get free updates?"** → Cập nhật miễn phí trọn đời sản phẩm.

#### Contact Section:
- Form liên hệ với các trường: First Name, Last Name, Email, Message
- Gửi form qua POST /Home/Contact

### 3.2. Trang Pricing riêng (`/Home/Pricing`)

#### Các gói giá:
| Gói | Giá/tháng | Giá/năm | Mô tả |
|-----|-----------|---------|--------|
| Starter | $99 | $84 | All the basics for business that are just getting started |
| Pro (15% OFF) | $199 | $169 | Better for growing business that want more customers |
| Enterprise | $499 | $424 | Advance features for enterprise who need more customization |

#### So sánh chi tiết các gói:
| Tính năng | Starter | Pro | Enterprise |
|-----------|---------|-----|------------|
| 14-Day Free Trial | ✅ | ✅ | ✅ |
| Components | 150+ | 500+ | Unlimited |
| Community Support | ✅ | ✅ | ✅ |
| Integrations | ❌ | ✅ | ✅ |
| Custom Fields | ❌ | 25 | Unlimited |
| Social Media Automation | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ❌ | ✅ |
| Campaign Management | ❌ | ❌ | ✅ |
| Custom Permissions | ❌ | ❌ | ✅ |

#### FAQ Pricing:
1. **"What counts towards the 100 responses limit?"** → Đếm tất cả responses từ forms trong 1 tháng. Đạt 100 thì chờ tháng sau reset.
2. **"How do you process payments?"** → Chấp nhận Visa®, MasterCard®, American Express®, PayPal®.
3. **"What payment methods do you accept?"** → 2Checkout hỗ trợ mọi loại thẻ tín dụng/ghi nợ và PayPal.
4. **"Do you have a money-back guarantee?"** → Có! Hoàn tiền trong 48 giờ sau khi mua.
5. **"I have more questions. Where can I get help?"** → Liên hệ support team.

---

### 3.3. Hệ thống tài khoản (Account System)

#### Đăng nhập (`/Account/Login`):
- Trường: Email, Password, Remember Me (checkbox)
- Sau khi đăng nhập thành công → chuyển đến `/Dashboard`

#### Đăng ký (`/Account/Register`):
- Trường: Username, Email, Password
- Sau khi đăng ký thành công → chuyển đến trang Login

#### Quên mật khẩu (`/Account/ForgotPassword`):
- Nhập email → chuyển đến trang Reset Password

#### Đặt lại mật khẩu (`/Account/ResetPassword`):
- Trường: Email (tự điền), New Password, Confirm Password
- Kiểm tra password khớp → thông báo thành công → chuyển đến Login

---

### 3.4. eCommerce / Cửa hàng (Shop)

#### Danh mục sản phẩm:
Sofa, Table, Bed, Chair, Shelf, Cabinet, Desk, Decor, Lighting

#### Danh sách sản phẩm (27 sản phẩm nội thất):

| ID | Mã | Tên | Giá ($) | Danh mục | Chất liệu | Kích thước | Màu | Rating |
|----|-----|------|---------|----------|------------|------------|-----|--------|
| 1 | SF-001 | Nordic Velvet Sofa | 1,299.99 | Sofa | Velvet & Oak | 220x90x85 cm | Emerald Green | 4.8 |
| 2 | TB-002 | Marble Dining Table | 1,849.50 | Table | Marble & Steel | 180x90x75 cm | White/Gold | 4.9 |
| 3 | BD-003 | King Platform Bed Frame | 1,599.00 | Bed | Linen & Pine | 200x180x120 cm | Light Gray | 4.7 |
| 4 | CH-004 | Eames Lounge Chair | 899.99 | Chair | Leather & Walnut | 84x85x89 cm | Black/Walnut | 4.8 |
| 5 | TB-005 | Glass Coffee Table | 449.00 | Table | Glass & Steel | 120x60x45 cm | Clear/Gold | 4.5 |
| 6 | SH-006 | Modular Bookshelf | 329.99 | Shelf | Wood & Iron | 80x30x180 cm | Rustic Brown | 4.3 |
| 7 | SF-007 | L-Shape Sectional Sofa | 1,749.00 | Sofa | Fabric & Foam | 280x170x85 cm | Charcoal Gray | 4.6 |
| 8 | CB-008 | Kitchen Island Cart | 799.50 | Cabinet | Wood & Granite | 120x60x90 cm | White/Gray | 4.7 |
| 9 | DK-009 | Standing Desk Electric | 679.99 | Desk | Bamboo & Steel | 160x80x65-130 cm | Natural/Black | 4.9 |
| 10 | CB-010 | Wardrobe Closet System | 2,199.00 | Cabinet | MDF & Mirror | 250x60x220 cm | Matte White | 4.6 |
| 11 | CH-011 | Rattan Accent Chair | 349.00 | Chair | Natural Rattan | 70x75x80 cm | Natural/Cream | 4.4 |
| 12 | BD-012 | Nightstand with Drawer | 269.50 | Bed | Oak & Tech | 50x40x55 cm | Natural Oak | 4.5 |
| 13 | TB-014 | Console Table Entryway | 399.00 | Table | Solid Mango | 120x35x80 cm | Espresso | 4.4 |
| 14 | SF-015 | Chesterfield Sofa | 2,399.00 | Sofa | Top-grain Leather | 230x90x80 cm | Cognac Brown | 4.9 |
| 15 | CH-016 | Dining Chair Set (4) | 549.99 | Chair | PU Leather & Metal | 45x52x82 cm | Tan/Black | 4.6 |
| 16 | DC-017 | Outdoor Patio Set | 1,299.00 | Decor | Aluminum & Olefin | 250x200x75 cm | Gray/Teal | 4.7 |
| 17 | SH-018 | Floating Wall Shelves | 129.99 | Shelf | Solid Pine | 60/80/100x20x3 cm | Walnut | 4.2 |
| 18 | CB-019 | TV Media Console | 529.00 | Cabinet | Engineered Wood | 180x40x45 cm | Dark Walnut | 4.8 |
| 19 | DK-020 | Kids Study Desk | 299.99 | Desk | MDF & Steel | 100x60x55-75 cm | Blue/White | 4.5 |
| 20 | DK-021 | L-Shaped Office Desk | 579.00 | Desk | Engineered Wood | 160x120x75 cm | Black/Oak | 4.6 |
| 21 | BD-022 | Vanity Makeup Table | 479.99 | Bed | MDF & Glass | 100x45x140 cm | Rose Gold/White | 4.7 |
| 22 | SF-023 | Futon Sofa Bed | 649.99 | Sofa | Linen & Foam | 200x90x85 cm | Navy Blue | 4.4 |
| 23 | LT-024 | Pendant Ceiling Light | 159.00 | Lighting | Metal & Glass | 30x30x120 cm | Matte Black | 4.3 |
| 24 | DC-025 | Woven Area Rug 8x10 | 349.00 | Decor | Natural Jute | 240x300 cm | Natural Beige | 4.5 |
| 25 | CB-026 | Bathroom Vanity Unit | 689.00 | Cabinet | Bamboo & Ceramic | 80x45x85 cm | Natural Bamboo | 4.6 |
| 26 | CH-027 | Bar Stool Set (2) | 279.00 | Chair | PU Leather & Chrome | 42x42x60-82 cm | Cream/Chrome | 4.4 |
| 27 | TB-029 | Round Dining Table | 999.00 | Table | Solid Walnut | Ø120x75 cm | Dark Walnut | 4.8 |

#### Trạng thái sản phẩm:
- **Publish**: Đang bán (phần lớn sản phẩm)
- **Scheduled**: Lên lịch bán (ID: 3, 7, 16)
- **Inactive**: Ngừng bán (ID: 13, 20, 27)

#### Tính năng giỏ hàng:
- Thêm sản phẩm vào giỏ: `POST /Shop/AddToCartAPI` (id, quantity)
- Xem giỏ hàng: `GET /Shop/Cart`
- Checkout: `GET /Shop/CheckOut`
- Nếu sản phẩm đã có trong giỏ → tăng số lượng

#### Tính năng Wishlist (Yêu thích):
- Toggle thêm/xóa: `POST /Shop/AddToWishlistAPI` (id)
- Xóa khỏi wishlist: `POST /Shop/RemoveFromWishlistAPI` (id)
- Xem wishlist: `GET /Shop/Wishlist`

---

### 3.5. Invoice (Hóa đơn)

- **Danh sách hóa đơn**: `/Invoice/List` - Hiển thị bảng danh sách hóa đơn
- **Chi tiết hóa đơn**: `/Invoice/Detail/{id}` - Xem chi tiết theo ID
- **Tạo hóa đơn**: `/Invoice/Add` - Form tạo hóa đơn mới

---

### 3.6. Logistics (Vận chuyển)

#### Dashboard Logistics (`/Logistics/Dashboard`):
- Tổng quan thống kê vận chuyển

#### Fleet Tracking (`/Logistics/Fleet`):
- Theo dõi đội xe trên bản đồ thời gian thực
- Sử dụng bản đồ OpenStreetMap

#### Tracking API (REST API):

**Lấy vị trí tất cả xe:**
```
GET /api/tracking/vehicles
```
Response: Array các xe với thông tin vehicleId, lat, lng, speed, status, updatedAt

**Lấy vị trí 1 xe cụ thể:**
```
GET /api/tracking/vehicles/{vehicleId}/position
```
Response: vehicleId, lat, lng, speed, status, updatedAt

#### Danh sách xe (Giả lập):
| Biển số | Vĩ độ | Kinh độ | Tốc độ | Trạng thái |
|---------|-------|---------|--------|------------|
| VN-342808 | 21.0285 | 105.8542 | 52 km/h | on-route (đang vận chuyển) |
| VN-954784 | 20.4464 | 106.3369 | 0 | loading (đang xếp hàng) |
| VN-342809 | 21.2819 | 105.2281 | 48 km/h | on-route |
| VN-745621 | 21.1861 | 106.0763 | 0 | unloading (đang dỡ hàng) |
| VN-231456 | 21.0285 | 105.8542 | 0 | waiting (đang chờ) |
| VN-889234 | 21.2819 | 105.2281 | 55 km/h | on-route |

#### Trạng thái xe:
- **on-route**: Đang trên đường vận chuyển (tọa độ thay đổi theo thời gian thực)
- **loading**: Đang xếp hàng
- **unloading**: Đang dỡ hàng
- **waiting**: Đang chờ

---

### 3.7. Email (`/Email`)
- Giao diện quản lý email kiểu Gmail/Outlook
- Hỗ trợ xem inbox, sent, drafts, starred, spam, trash

### 3.8. Calendar (`/Calendar`)
- Lịch công việc/sự kiện
- Hỗ trợ xem theo ngày/tuần/tháng

### 3.9. Kanban Board (`/Kanban`)
- Bảng quản lý công việc dạng Kanban (kéo thả)
- Các cột: To Do, In Progress, Done

### 3.10. Dashboard (`/Dashboard`)
- Trang tổng quan quản trị
- Hiển thị analytics, thống kê eCommerce
- Breadcrumb navigation: Home > Dashboard

---

## 4. MÔ HÌNH DỮ LIỆU (Data Models)

### 4.1. User (Người dùng)
```
- Id (int, Primary Key)
- Username (string, Required, max 50 chars)
- Email (string, Required, max 100 chars, EmailAddress)
- PasswordHash (string, Required, max 256 chars)
- FullName (string?, max 100 chars)
- Phone (string?, max 20 chars)
- AvatarUrl (string?, max 500 chars)
- IsActive (bool, default true)
- CreatedAt (DateTime, default UTC now)
- LastLoginAt (DateTime?)
- RoleId (int?, FK → Roles)
```

### 4.2. Role (Vai trò)
```
- Id (int, Primary Key)
- Name (string, Required, max 50 chars)
- Description (string?, max 200 chars)
- CreatedAt (DateTime, default UTC now)
- Users (ICollection<User>) - Navigation
- RolePermissions (ICollection<RolePermission>) - Navigation
```

### 4.3. Permission (Quyền hạn)
```
- Id (int, Primary Key)
- Name (string, Required, max 100 chars)
- Description (string?, max 200 chars)
- Module (string?, max 50 chars) - VD: "Users", "Invoice", "eCommerce"
- CreatedAt (DateTime, default UTC now)
- RolePermissions (ICollection<RolePermission>) - Navigation
```

### 4.4. RolePermission (Quyền theo vai trò)
```
- Id (int, Primary Key)
- RoleId (int, FK → Roles)
- PermissionId (int, FK → Permissions)
```

### 4.5. Product (Sản phẩm)
```
- Id (int)
- Code (string) - Mã sản phẩm
- Name (string) - Tên sản phẩm
- Description (string) - Mô tả
- Category (string) - Danh mục
- Image (string) - Đường dẫn ảnh
- Price (decimal) - Giá
- Stock (int) - Tồn kho
- SKU (int) - Mã kho
- Qty (int) - Số lượng đã bán
- Status (string) - Trạng thái (Publish/Scheduled/Inactive)
- Material (string) - Chất liệu
- Dimensions (string) - Kích thước
- Color (string) - Màu sắc
- Rating (double) - Đánh giá (thang 5.0)
- CreatedDate (DateTime)
```

### 4.6. CartItem (Giỏ hàng)
```
- ProductId (int)
- ProductName (string)
- Image (string)
- Price (decimal)
- Quantity (int)
- TotalPrice (decimal, computed) = Price × Quantity
```

### 4.7. Order (Đơn hàng)
```
- Id (int)
- OrderDate (DateTime)
- CustomerName (string)
- ShippingAddress (string)
- TotalAmount (decimal)
- Status (string) - VD: "Pending"
```

### 4.8. ContactMessage (Tin nhắn liên hệ)
```
- Id (int, Primary Key)
- Name (string, Required, max 100 chars)
- Email (string, Required, max 100 chars, EmailAddress)
- Message (string, Required, max 2000 chars)
- IsRead (bool, default false)
- CreatedAt (DateTime, default UTC now)
```

---

## 5. API ENDPOINTS

| Method | URL | Mô tả | Parameters |
|--------|-----|--------|------------|
| GET | `/` | Landing Page | - |
| GET | `/Home/Pricing` | Trang bảng giá | - |
| POST | `/Home/Contact` | Gửi form liên hệ | firstName, lastName, email, message |
| GET | `/Account/Login` | Trang đăng nhập | - |
| POST | `/Account/Login` | Xử lý đăng nhập | email, password, rememberMe |
| GET | `/Account/Register` | Trang đăng ký | - |
| POST | `/Account/Register` | Xử lý đăng ký | username, email, password |
| GET | `/Account/ForgotPassword` | Trang quên MK | - |
| POST | `/Account/ForgotPassword` | Xử lý quên MK | email |
| GET | `/Account/ResetPassword` | Trang reset MK | email (query) |
| POST | `/Account/ResetPassword` | Xử lý reset MK | email, newPassword, confirmPassword |
| GET | `/Dashboard` | Dashboard admin | - |
| GET | `/Shop` | Cửa hàng | - |
| GET | `/Shop/ProductList` | Danh sách SP | - |
| GET | `/Shop/AddProduct` | Form thêm SP | - |
| GET | `/Shop/Cart` | Giỏ hàng | - |
| GET | `/Shop/CheckOut` | Checkout | - |
| GET | `/Shop/Wishlist` | Danh sách yêu thích | - |
| POST | `/Shop/AddToCartAPI` | Thêm vào giỏ (AJAX) | id, quantity (default=1) |
| POST | `/Shop/AddToWishlistAPI` | Toggle wishlist (AJAX) | id |
| POST | `/Shop/RemoveFromWishlistAPI` | Xóa khỏi wishlist | id |
| GET | `/Shop/AddToCart` | Thêm vào giỏ (redirect) | id, quantity |
| GET | `/Invoice` | Danh sách hóa đơn | - |
| GET | `/Invoice/List` | Danh sách hóa đơn | - |
| GET | `/Invoice/Detail/{id}` | Chi tiết hóa đơn | id |
| GET | `/Invoice/Add` | Form tạo hóa đơn | - |
| GET | `/Email` | Email inbox | - |
| GET | `/Calendar` | Lịch | - |
| GET | `/Kanban` | Kanban board | - |
| GET | `/Logistics/Dashboard` | Dashboard logistics | - |
| GET | `/Logistics/Fleet` | Tracking đội xe | - |
| GET | `/api/tracking/vehicles` | API: Vị trí tất cả xe | - |
| GET | `/api/tracking/vehicles/{vehicleId}/position` | API: Vị trí 1 xe | vehicleId |

---

## 6. GIAO DIỆN VÀ LAYOUT (UI Layout)

### 6.1. Layout công khai (_Layout.cshtml):
- **Navbar**: Logo Frest, menu (Home, Features, Team, FAQ, Contact us, Pages dropdown), Theme toggle (dark/light mode), Login/Register button, Hamburger menu (mobile)
- **Footer**: Logo, mô tả, App Store/Google Play download links, Links (Demos, Pages), Copyright by Nguyen_Long & Hoang_Duc, Social links (GitHub, Facebook, Twitter, Instagram)
- **Back to Top**: Nút cuộn về đầu trang

### 6.2. Layout Admin (_AdminLayout.cshtml):
- **Sidebar** (trái):
  - Logo Frest
  - Menu items:
    - Dashboards (Analytics, eCommerce) - có badge "5"
    - Front Pages (Landing, Login, Register, Pricing, Payment, Checkout)
    - APPS & PAGES section:
      - Email
      - Calendar
      - Kanban
      - eCommerce (Shop, Products → Product List/Add Product, Wishlist, Check out)
      - Logistics (Dashboard, Fleet)
      - Invoice
      - Users (List, View)
      - Roles & Permissions (Roles, Permissions)
      - Pages (Account Settings, Profile, FAQ)

- **Topbar** (trên):
  - Sidebar toggler, Search bar (Ctrl+/)
  - Language, Theme, Grid, Notifications (badge 5), User avatar

### 6.3. Auth Layout (_AuthLayout.cshtml):
- Layout riêng cho các trang đăng nhập/đăng ký (không navbar/footer)

---

## 7. CÁC FILE CSS VÀ CHỨC NĂNG

| File CSS | Chức năng |
|----------|-----------|
| site.css | Style chung cho Landing Page (navbar, hero, features, team, pricing, FAQ, contact, footer) |
| admin.css | Style cho Admin panel (sidebar, topbar, layout) |
| auth.css | Style cho trang Login/Register/ForgotPassword |
| shop.css | Style cho trang Shop (grid sản phẩm, filters) |
| custom-shop.css | Style tùy chỉnh thêm cho Shop |
| add-product.css | Style cho form thêm sản phẩm |
| dashboard.css | Style cho Dashboard |
| pricing.css | Style cho trang Pricing riêng |
| invoice.css | Style cho trang Invoice List/Add |
| invoice-detail.css | Style cho trang Invoice Detail |
| calendar.css | Style cho Calendar |
| email.css | Style cho Email |
| kanban.css | Style cho Kanban Board |
| fleet-tracking.css | Style cho Fleet Tracking (bản đồ) |

---

## 8. CÁC FILE JAVASCRIPT VÀ CHỨC NĂNG

| File JS | Chức năng |
|---------|-----------|
| site.js | Navbar scroll, theme toggle, mobile menu, smooth scroll, animations, back-to-top |
| admin.js | Sidebar toggle/collapse, topbar, submenu expand/collapse |
| auth.js | Form validation, password toggle, animations |
| shop.js | Product grid/list toggle, cart AJAX, wishlist toggle, filters, pagination |
| dashboard.js | Charts, stats animation |
| invoice.js | Invoice table, filters, form handling |
| calendar.js | Calendar initialization, event management |
| email.js | Email list, compose, read/unread, folders |
| kanban.js | Drag & drop, card management, columns |
| fleet-tracking.js | Map initialization (OpenStreetMap), vehicle markers, real-time position updates |

---

## 9. DATABASE CONFIGURATION

```
Server: ApplicationDbContext\SQLEXPRESS
Database: QLSP
Connection: Trusted_Connection=True; MultipleActiveResultSets=True; TrustServerCertificate=True
```

**Lưu ý**: Database connection hiện đang commented out trong Program.cs. Ứng dụng đang sử dụng dữ liệu mẫu (in-memory) cho sản phẩm, giỏ hàng, và wishlist.

---

## 10. THÔNG TIN BỔ SUNG CHO CHATBOT

### Câu hỏi thường gặp mà chatbot nên trả lời:

#### Về sản phẩm:
- "Có bao nhiêu sản phẩm?" → 27 sản phẩm nội thất
- "Sản phẩm đắt nhất là gì?" → Chesterfield Sofa ($2,399) hoặc Wardrobe Closet System ($2,199)
- "Sản phẩm rẻ nhất là gì?" → Floating Wall Shelves ($129.99)
- "Có bao nhiêu danh mục?" → 9 danh mục: Sofa, Table, Bed, Chair, Shelf, Cabinet, Desk, Decor, Lighting
- "Sản phẩm được đánh giá cao nhất?" → Marble Dining Table, Standing Desk Electric, Chesterfield Sofa (4.9/5)

#### Về hệ thống:
- "Website sử dụng công nghệ gì?" → ASP.NET Core MVC, .NET 10, SQL Server, Entity Framework Core
- "Ai phát triển website?" → Nguyen_Long & Hoang_Duc
- "Website có dark mode không?" → Có, hỗ trợ chuyển đổi dark/light mode
- "Có hỗ trợ mobile không?" → Có, website responsive với hamburger menu trên mobile

#### Về thanh toán:
- "Chấp nhận thanh toán gì?" → Visa, MasterCard, American Express, PayPal
- "Có hoàn tiền không?" → Có, trong vòng 48 giờ

#### Về hỗ trợ:
- "Cập nhật có mất phí không?" → Không, cập nhật miễn phí trọn đời
- "License nào cho SaaS?" → Extended license

### Navigation Map cho Chatbot:
```
Trang chủ → /
Bảng giá → /Home/Pricing
Đăng nhập → /Account/Login
Đăng ký → /Account/Register
Quên mật khẩu → /Account/ForgotPassword
Dashboard → /Dashboard
Cửa hàng → /Shop
Danh sách sản phẩm → /Shop/ProductList
Thêm sản phẩm → /Shop/AddProduct
Giỏ hàng → /Shop/Cart
Thanh toán → /Shop/CheckOut
Wishlist → /Shop/Wishlist
Email → /Email
Lịch → /Calendar
Kanban → /Kanban
Hóa đơn → /Invoice
Tạo hóa đơn → /Invoice/Add
Logistics → /Logistics/Dashboard
Theo dõi xe → /Logistics/Fleet
```

---

## 11. HƯỚNG DẪN TÍCH HỢP AI CHATBOT

### Phương án 1: Sử dụng OpenAI / Google Gemini API (Recommended)

#### Bước 1: Cài đặt NuGet packages
```bash
dotnet add package OpenAI --version 2.x
# hoặc
dotnet add package Google.Cloud.AIPlatform.V1
```

#### Bước 2: Tạo ChatbotController
```csharp
// Controllers/ChatbotController.cs
using Microsoft.AspNetCore.Mvc;

[Route("api/chatbot")]
[ApiController]
public class ChatbotController : ControllerBase
{
    [HttpPost("ask")]
    public async Task<IActionResult> Ask([FromBody] ChatRequest request)
    {
        // 1. Load training data (file này)
        // 2. Gửi system prompt + user question đến AI API
        // 3. Trả về response
        
        var systemPrompt = System.IO.File.ReadAllText("chatbot-training-data.md");
        // ... call AI API with systemPrompt + request.Message
        
        return Ok(new { response = "..." });
    }
}

public class ChatRequest
{
    public string Message { get; set; }
}
```

#### Bước 3: Thêm chatbot widget vào Layout
```html
<!-- Thêm vào _Layout.cshtml hoặc _AdminLayout.cshtml trước </body> -->
<div id="chatbot-widget">
    <button id="chatbot-toggle">💬</button>
    <div id="chatbot-container" style="display:none;">
        <div id="chatbot-header">AI Assistant</div>
        <div id="chatbot-messages"></div>
        <div id="chatbot-input">
            <input type="text" id="chatbot-msg" placeholder="Hỏi gì đi..." />
            <button id="chatbot-send">Gửi</button>
        </div>
    </div>
</div>
<script src="~/js/chatbot.js"></script>
```

#### Bước 4: Tạo chatbot JavaScript
```javascript
// wwwroot/js/chatbot.js
document.getElementById('chatbot-send').addEventListener('click', async () => {
    const msg = document.getElementById('chatbot-msg').value;
    if (!msg.trim()) return;
    
    // Hiển thị tin nhắn user
    appendMessage('user', msg);
    document.getElementById('chatbot-msg').value = '';
    
    // Gọi API
    const res = await fetch('/api/chatbot/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
    });
    const data = await res.json();
    appendMessage('bot', data.response);
});
```

### Phương án 2: Sử dụng dịch vụ bên thứ 3
- **Dialogflow (Google)**: Tạo agent → import training data → embed iframe
- **Botpress**: Self-hosted hoặc cloud → tạo knowledge base từ file này
- **Tidio / Crisp / Intercom**: Embed script + sử dụng file này làm knowledge base

### Phương án 3: Rule-based chatbot (Không cần AI)
- Sử dụng file này để tạo intent-response mapping
- So khớp từ khóa từ câu hỏi user → trả response tương ứng
- Phù hợp cho FAQ đơn giản

---

## 12. SYSTEM PROMPT CHO AI CHATBOT

```
Bạn là trợ lý AI của website Frest - một Admin Dashboard & eCommerce Template hiện đại.
Bạn được phát triển bởi Nguyen_Long & Hoang_Duc.

Vai trò của bạn:
1. Trả lời câu hỏi về tính năng website
2. Hướng dẫn điều hướng trang
3. Cung cấp thông tin sản phẩm nội thất
4. Giải đáp về bảng giá và thanh toán
5. Hỗ trợ kỹ thuật cơ bản

Quy tắc:
- Trả lời ngắn gọn, chính xác
- Sử dụng tiếng Việt hoặc tiếng Anh tùy ngôn ngữ người dùng
- Nếu không biết, nói "Tôi không có thông tin về điều này, vui lòng liên hệ support"
- Cung cấp link trang khi phù hợp
- Thân thiện và chuyên nghiệp
```
