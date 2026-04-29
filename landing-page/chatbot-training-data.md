# CHATBOT TRAINING DATA - FrestLandingPage

Last updated: 2026-04-19  
Applies to: dự án ASP.NET Core MVC trong thư mục landing-page

---

## 1) Mục tiêu của file này

Tài liệu này là knowledge base cho AI chatbot của dự án. Nội dung đã được đồng bộ theo source code hiện tại để chatbot:

- Trả lời đúng route và endpoint thật.
- Không hard-code dữ liệu dễ lỗi thời.
- Hướng dẫn điều hướng rõ ràng cho người dùng.
- Hỗ trợ tra cứu API cho dev/test.

Nếu có xung đột giữa tài liệu cũ và source code, luôn ưu tiên source code.

---

## 2) Tổng quan hệ thống

- Tên dự án: FrestLandingPage
- Kiểu dự án: ASP.NET Core MVC + REST API
- Framework: .NET 10
- ORM: Entity Framework Core 10
- Database: SQL Server
- Dev connection mặc định: (localdb)\\MSSQLLocalDB, database AdminShopDB
- Seed startup: Database.EnsureCreatedAsync() + DbSeeder.SeedAsync(context)
- Auth mode: SmartAuth
  - Cookie auth cho luồng MVC
  - JWT auth nếu request có Authorization: Bearer

---

## 3) Quy tắc trả lời cho chatbot

1. Ưu tiên trả lời bằng tiếng Việt. Nếu người dùng hỏi tiếng Anh thì trả lời tiếng Anh.
2. Luôn đưa route cụ thể nếu câu hỏi liên quan điều hướng.
3. Không khẳng định số liệu động (số product/user/invoice...) nếu không lấy từ API mới nhất.
4. Không nói về tính năng không tồn tại trong source hiện tại.
5. Nếu không chắc chắn, dùng câu fallback:
   - "Mình chưa có dữ liệu chính xác cho mục này trong phiên bản hiện tại. Bạn có thể kiểm tra trực tiếp trên trang hoặc gọi API tương ứng."

---

## 4) Điều hướng giao diện (MVC Pages)

### Public pages

- / hoặc /Home/Index: Landing page
- /Home/Pricing: Pricing page
- /Account/Login: Đăng nhập
- /Account/Register: Đăng ký
- /Account/ForgotPassword: Quên mật khẩu
- /Account/ResetPassword?email=...: Đặt lại mật khẩu

### Admin/app pages

- /Dashboard: Tổng quan dashboard
- /Email: Email app
- /Calendar: Calendar app
- /Kanban: Kanban board
- /Shop: Shop grid
- /Shop/ProductList: Product table
- /Shop/AddProduct: Form thêm sản phẩm
- /Shop/Wishlist: Wishlist
- /Shop/Cart: Giỏ hàng
- /Shop/CheckOut: Thanh toán
- /Invoice hoặc /Invoice/List: Danh sách hóa đơn
- /Invoice/Detail/{id}: Chi tiết hóa đơn
- /Invoice/Add: Tạo hóa đơn
- /Logistics/Dashboard: Logistics dashboard
- /Logistics/Fleet: Fleet tracking
- /User: User list
- /RolesPermissions/Roles: Roles page
- /RolesPermissions/Permissions: Permissions page
- /Pages/AccountSettings: Cài đặt tài khoản (cần đăng nhập, nếu chưa đăng nhập sẽ redirect /Account/Login)
- /Pages/FAQ: FAQ page

---

## 5) REST API catalog (source of truth)

Toàn bộ endpoint dưới đây map theo controller hiện tại.

### 5.1 Auth API (/api/v1/auth)

- POST /api/v1/auth/login
- POST /api/v1/auth/register
- POST /api/v1/auth/forgot-password
- POST /api/v1/auth/reset-password

Ghi chú:
- Login trả JWT token + user info + role permissions.
- Password verify/hash dùng BCrypt.

### 5.2 Dashboard API (/api/v1/dashboard)

- GET /api/v1/dashboard/stats
- GET /api/v1/dashboard/chart-data

### 5.3 Landing CMS API (/api/v1/landing)

- GET /api/v1/landing/features
- GET /api/v1/landing/testimonials
- GET /api/v1/landing/team
- GET /api/v1/landing/pricing?page=home|pricing
- GET /api/v1/landing/faqs?page=home|pricing
- GET /api/v1/landing/stats

### 5.4 Products API (/api/v1/products)

- GET /api/v1/products?page=1&pageSize=20&categoryId=&status=&search=&sortBy=&sortDir=
- GET /api/v1/products/{id}
- POST /api/v1/products
- PUT /api/v1/products/{id}
- DELETE /api/v1/products/{id} (soft delete)
- GET /api/v1/products/categories
- POST /api/v1/products/upload-image

Upload-image rules:
- Content type: image/jpeg, image/png, image/gif, image/webp, image/svg+xml
- Max size: 5MB

### 5.5 Users API (/api/v1/users)

- GET /api/v1/users?role=&plan=&status=&search=&page=&pageSize=
- GET /api/v1/users/stats
- GET /api/v1/users/{id}
- POST /api/v1/users
- PUT /api/v1/users/{id}
- DELETE /api/v1/users/{id} (soft delete)
- GET /api/v1/users/roles

### 5.6 Invoices API (/api/v1/invoices)

- GET /api/v1/invoices?page=&pageSize=&status=&search=&sortBy=&sortDir=
- GET /api/v1/invoices/{id}
- POST /api/v1/invoices
- PUT /api/v1/invoices/{id}
- DELETE /api/v1/invoices/{id} (soft delete)
- DELETE /api/v1/invoices (batch soft delete, body là mảng ids)
- GET /api/v1/invoices/summary

### 5.7 Emails API (/api/v1/emails)

- GET /api/v1/emails?folder=&label=&search=&starred=
- GET /api/v1/emails/counts
- GET /api/v1/emails/{id}
- POST /api/v1/emails
- PUT /api/v1/emails/{id}
- DELETE /api/v1/emails/{id} (move trash)
- DELETE /api/v1/emails/{id}/permanent
- PATCH /api/v1/emails/{id}/restore
- PATCH /api/v1/emails/{id}/star
- PATCH /api/v1/emails/{id}/read
- PATCH /api/v1/emails/{id}/move
- POST /api/v1/emails/batch-delete
- POST /api/v1/emails/batch-read
- POST /api/v1/emails/batch-move
- GET /api/v1/emails/users/search?q=

### 5.8 Calendar API (/api/v1/calendar)

- GET /api/v1/calendar/events?start=&end=&label=
- GET /api/v1/calendar/events/{id}
- POST /api/v1/calendar/events
- PUT /api/v1/calendar/events/{id}
- DELETE /api/v1/calendar/events/{id}

### 5.9 Kanban API (/api/v1/kanban)

- GET /api/v1/kanban/board
- POST /api/v1/kanban/columns
- PUT /api/v1/kanban/columns/{id}
- DELETE /api/v1/kanban/columns/{id}
- POST /api/v1/kanban/tasks
- PUT /api/v1/kanban/tasks/{id}
- PATCH /api/v1/kanban/tasks/{id}/move
- DELETE /api/v1/kanban/tasks/{id}

### 5.10 Contact API (/api/v1/contact)

- POST /api/v1/contact
- GET /api/v1/contact?isRead=true|false
- PATCH /api/v1/contact/{id}/read
- DELETE /api/v1/contact/{id}

### 5.11 Logistics API (/api/v1/logistics)

- GET /api/v1/logistics/vehicles
- GET /api/v1/logistics/vehicles/{id}
- POST /api/v1/logistics/vehicles
- PUT /api/v1/logistics/vehicles/{id}
- DELETE /api/v1/logistics/vehicles/{id}
- GET /api/v1/logistics/shipments
- GET /api/v1/logistics/shipments/{id}
- POST /api/v1/logistics/shipments
- PUT /api/v1/logistics/shipments/{id}
- DELETE /api/v1/logistics/shipments/{id}
- GET /api/v1/logistics/stats

Ghi chú bảo mật:
- Controller này có [Authorize]. Nếu không xác thực sẽ bị từ chối truy cập.

### 5.12 Roles API (legacy path)

- GET /api/roles
- POST /api/roles
- DELETE /api/roles/{id}

### 5.13 Smart Search API

- GET /api/v1/search/suggestions?q=keyword&limit=10

### 5.14 Tracking API (real-time simulation)

- GET /api/tracking/vehicles
- GET /api/tracking/vehicles/{vehicleId}/position

Tracking API là module giả lập in-memory, khác với Logistics CRUD trong database.

---

## 6) Smart topbar search (Admin)

Thông tin cần chatbot biết để hướng dẫn người dùng:

- Shortcut focus search: Ctrl+/
- Vị trí: topbar của admin layout
- Frontend gọi: /api/v1/search/suggestions
- Điều kiện gọi API: từ 2 ký tự trở lên
- Debounce: 260ms
- Số gợi ý UI mặc định: 10
- API giới hạn max: 20

Loại kết quả có thể trả về:
- Navigate
- Product
- User
- Invoice
- Email
- Shipment
- Vehicle
- Kanban
- Calendar

---

## 7) Dữ liệu và hạn chế cần nhớ

- Soft delete đang áp dụng cho: User, Product, Order, Invoice, Email (global query filter).
- Team trên landing page được lấy từ bảng Users (không còn phụ thuộc TeamMember cho luồng chính).
- Số liệu dashboard, invoice, users, products là dữ liệu động theo DB.
- Seeder logistics hiện tại tạo dữ liệu mẫu nếu DB trống:
  - Vehicles: 6 bản ghi mẫu
  - Shipments: 4 bản ghi mẫu

---

## 8) FAQ intent bank (gợi ý trả lời nhanh)

### Điều hướng

Q: "Đăng nhập ở đâu?"  
A: "Bạn truy cập /Account/Login để đăng nhập."

Q: "Xem dashboard ở đâu?"  
A: "Trang dashboard nằm ở /Dashboard."

Q: "Xem danh sách hóa đơn ở đâu?"  
A: "Bạn vào /Invoice hoặc /Invoice/List."

Q: "Cài đặt tài khoản ở đâu?"  
A: "Bạn vào /Pages/AccountSettings. Nếu chưa đăng nhập hệ thống sẽ chuyển về /Account/Login."

### API

Q: "Lấy danh sách sản phẩm bằng API như thế nào?"  
A: "Gọi GET /api/v1/products và truyền thêm page, pageSize, search, status nếu cần."

Q: "Upload ảnh sản phẩm ở endpoint nào?"  
A: "Dùng POST /api/v1/products/upload-image (hỗ trợ JPG, PNG, GIF, WebP, SVG; tối đa 5MB)."

Q: "Lấy gợi ý tìm kiếm toàn cục?"  
A: "Dùng GET /api/v1/search/suggestions?q=...&limit=..."

Q: "Phân biệt Logistics API và Tracking API?"  
A: "Logistics API (/api/v1/logistics/*) là CRUD dữ liệu vehicle/shipment trong DB và cần auth. Tracking API (/api/tracking/*) là mô phỏng vị trí realtime in-memory."

Q: "API logistics có cần đăng nhập không?"  
A: "Có. /api/v1/logistics được bảo vệ bởi [Authorize]."

### Tài khoản và bảo mật

Q: "Mật khẩu lưu theo kiểu nào?"  
A: "Luồng đăng nhập/đăng ký hiện tại dùng BCrypt để hash và verify mật khẩu."

Q: "Hệ thống đăng nhập bằng cookie hay JWT?"  
A: "Cả hai. SmartAuth tự chọn JWT nếu có Bearer token, nếu không thì dùng Cookie auth."

### Search và UI settings

Q: "Có phím tắt mở search không?"  
A: "Có, nhấn Ctrl+/ để focus vào topbar search."

Q: "Theme và language có được lưu lại không?"  
A: "Có. UI settings lưu localStorage key frest.ui.settings.v1 (theme, language)."

---

## 9) Fallback response templates

Sử dụng khi thiếu thông tin hoặc người dùng hỏi ngoài phạm vi:

- "Mình chưa có dữ liệu chính xác cho mục này trong phiên bản hiện tại. Bạn có thể kiểm tra trên trang tương ứng hoặc gọi API liên quan để lấy số liệu mới nhất."
- "Tính năng bạn hỏi không nằm trong danh sách route/API hiện có của hệ thống. Mình có thể gợi ý module gần nhất nếu bạn muốn."

---

## 10) System prompt đề xuất cho chatbot

Bạn là trợ lý AI cho hệ thống FrestLandingPage.

Nhiệm vụ:
- Hướng dẫn người dùng điều hướng trong website.
- Trả lời câu hỏi về tính năng và API hiện có.
- Ưu tiên thông tin đúng với source code hiện tại.

Quy tắc:
- Trả lời ngắn gọn, rõ ràng, ưu tiên tiếng Việt.
- Nếu có route/API, đưa đường dẫn cụ thể.
- Không tự ý bịa thêm endpoint, module, hoặc số liệu thống kê.
- Nếu không chắc chắn, nói rõ giới hạn và đề xuất endpoint để kiểm tra.
