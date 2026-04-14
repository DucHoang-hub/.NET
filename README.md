# Frest Admin Dashboard — ASP.NET Core MVC Web Application

> **Dự án:** Web ứng dụng quản trị doanh nghiệp (Admin Dashboard) xây dựng trên nền tảng ASP.NET Core MVC, lấy cảm hứng từ Frest Admin Template. Ứng dụng bao gồm Landing Page công khai, hệ thống quản trị nội bộ với nhiều module (eCommerce, Email, Kanban, Calendar, Invoice, Logistics, User Management), và hệ thống REST API đầy đủ.

---

## 📋 Mục lục

- [Tổng quan dự án](#tổng-quan-dự-án)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cách chạy dự án](#cách-chạy-dự-án)
- [Cấu hình cơ sở dữ liệu](#cấu-hình-cơ-sở-dữ-liệu)
- [Kiến trúc ứng dụng](#kiến-trúc-ứng-dụng)
- [Database Schema (Models)](#database-schema-models)
- [Entity Relationships (Quan hệ giữa các bảng)](#entity-relationships)
- [Layouts & Views](#layouts--views)
- [Controllers (MVC)](#controllers-mvc)
- [REST API Endpoints](#rest-api-endpoints)
- [Frontend (JavaScript & CSS)](#frontend-javascript--css)
- [Database Seeder](#database-seeder)
- [Soft Delete & Global Query Filters](#soft-delete--global-query-filters)
- [Quy ước & Patterns trong code](#quy-ước--patterns-trong-code)
- [Tình trạng hiện tại & Hạn chế](#tình-trạng-hiện-tại--hạn-chế)

---

## Tổng quan dự án

Đây là ứng dụng web **ASP.NET Core MVC** (.NET 10) bao gồm:

1. **Landing Page** (public) — Trang giới thiệu sản phẩm/dịch vụ, bao gồm: Hero Section, Features, Testimonials, Team Members, Pricing Plans, FAQ, Contact Form, Stats.
2. **Admin Dashboard** (nội bộ) — Giao diện quản trị với sidebar navigation, topbar, và nhiều module:
   - **Dashboard Analytics** — Thống kê tổng quan (products, orders, invoices, emails, users)
   - **eCommerce** — Shop, Product List, Add Product, Wishlist, Checkout
   - **Email** — Hệ thống email nội bộ (inbox, sent, draft, spam, trash, starred, labels)
   - **Calendar** — Quản lý sự kiện lịch (FullCalendar-style)
   - **Kanban Board** — Quản lý công việc theo cột (drag & drop)
   - **Invoice** — Quản lý hóa đơn (list, detail, create)
   - **Logistics** — Dashboard logistics và Fleet Tracking (bản đồ LeafletJS)
   - **User Management** — Quản lý người dùng (CRUD, filter, search, phân trang)
   - **Roles & Permissions** — Hệ thống RBAC (Role-Based Access Control)

3. **REST API** — Tất cả dữ liệu được phục vụ qua REST API (`/api/v1/...`) với JSON response, hỗ trợ CRUD, pagination, filtering, sorting.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| **Framework** | ASP.NET Core MVC (.NET 10) |
| **Ngôn ngữ** | C# (Backend), JavaScript (Frontend) |
| **ORM** | Entity Framework Core 10.0.2 |
| **Database** | Microsoft SQL Server (MSSQL Express) |
| **Database Name** | `AdminShopDB` |
| **View Engine** | Razor Views (`.cshtml`) + Razor Runtime Compilation |
| **Password Hashing** | BCrypt.Net-Next 4.1.0 (API Auth) + SHA256 (Account Controller) |
| **CSS** | Vanilla CSS (custom, per-module) |
| **Font** | Google Fonts — Inter (300–800) |
| **Icons** | Font Awesome 6.5.1 (CDN) |
| **Map** | Leaflet.js (Fleet Tracking) |
| **JS Libraries** | jQuery, Bootstrap (wwwroot/lib), FullCalendar (calendar) |
| **Nullable** | Disabled (`<Nullable>disable</Nullable>`) |
| **Hosting** | Kestrel (dev), cổng mặc định |

### NuGet Packages

```xml
<PackageReference Include="BCrypt.Net-Next" Version="4.1.0" />
<PackageReference Include="Microsoft.AspNetCore.Mvc.Razor.RuntimeCompilation" Version="10.0.5" />
<PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="10.0.2" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="10.0.2" />
```

---

## Cấu trúc thư mục

```
WEB_Nangcao/
├── README.md                              ← File này
├── add-logistics-tables.sql               ← SQL tạo bảng Logistics
├── LOGISTICS_IMPLEMENTATION_SUMMARY.md    ← Tóm tắt module Logistics
├── MIGRATION_GUIDE.md                     ← Hướng dẫn migration
│
└── landing-page/                          ← Thư mục chính của dự án .NET
    ├── FrestLandingPage.csproj            ← Project file (.NET 10)
    ├── Program.cs                         ← Entry point, DI, middleware, routing
    ├── appsettings.json                   ← Connection string, logging config
    │
    ├── Data/
    │   ├── ApplicationDbContext.cs         ← DbContext: DbSets, relationships, indexes, query filters
    │   └── DbSeeder.cs                    ← Seed data (Vehicles, Shipments)
    │
    ├── Models/                            ← 32 Entity/Model classes
    │   ├── User.cs                        ← Người dùng (RBAC, soft delete)
    │   ├── Role.cs                        ← Vai trò
    │   ├── Permission.cs                  ← Quyền hạn
    │   ├── RolePermission.cs              ← Bảng nối Role-Permission
    │   ├── Category.cs                    ← Danh mục sản phẩm (self-referencing hierarchy)
    │   ├── Product.cs                     ← Sản phẩm (soft delete)
    │   ├── Order.cs                       ← Đơn hàng (soft delete)
    │   ├── OrderItem.cs                   ← Chi tiết đơn hàng
    │   ├── OrderViewModel.cs              ← ViewModel cho checkout
    │   ├── Invoice.cs                     ← Hóa đơn (soft delete, computed Balance)
    │   ├── InvoiceItem.cs                 ← Chi tiết hóa đơn
    │   ├── Email.cs                       ← Email nội bộ (soft delete)
    │   ├── EmailAttachment.cs             ← Tệp đính kèm email
    │   ├── EmailLabel.cs                  ← Nhãn email (work, company, important, private)
    │   ├── KanbanColumn.cs                ← Cột Kanban
    │   ├── KanbanTask.cs                  ← Task Kanban
    │   ├── KanbanTaskAssignee.cs          ← Bảng nối Task-User (many-to-many)
    │   ├── CalendarEvent.cs               ← Sự kiện lịch
    │   ├── Vehicle.cs                     ← Phương tiện vận chuyển
    │   ├── Shipment.cs                    ← Lô hàng
    │   ├── Address.cs                     ← Địa chỉ người dùng
    │   ├── CartItem.cs                    ← Mục giỏ hàng (in-memory, không lưu DB)
    │   ├── ContactMessage.cs              ← Tin nhắn liên hệ
    │   ├── Feature.cs                     ← Features landing page (CMS)
    │   ├── Testimonial.cs                 ← Đánh giá khách hàng (CMS)
    │   ├── PricingPlan.cs                 ← Gói giá (CMS)
    │   ├── PricingFeature.cs              ← Tính năng từng gói giá (CMS)
    │   ├── ComparisonFeature.cs           ← Bảng so sánh tính năng (CMS)
    │   ├── FAQ.cs                         ← Câu hỏi thường gặp (CMS)
    │   ├── Stat.cs                        ← Thống kê trang chủ (CMS)
    │   ├── TeamMember.cs                  ← Team member (legacy, merged vào Users)
    │   └── ErrorViewModel.cs              ← Error view model
    │
    ├── Controllers/
    │   ├── HomeController.cs              ← Landing page (Index, Pricing, Contact)
    │   ├── AccountController.cs           ← Auth pages (Login, Register, ForgotPassword, ResetPassword)
    │   ├── DashboardController.cs         ← Trang Dashboard admin
    │   ├── ShopController.cs              ← eCommerce (Shop, ProductList, AddProduct, Cart, Checkout, Wishlist)
    │   ├── EmailController.cs             ← Trang Email
    │   ├── CalendarController.cs          ← Trang Calendar
    │   ├── KanbanController.cs            ← Trang Kanban
    │   ├── InvoiceController.cs           ← Trang Invoice (List, Detail, Add)
    │   ├── LogisticsController.cs         ← Logistics Dashboard & Fleet + vehicle/shipment API
    │   ├── UserController.cs              ← Trang User List
    │   ├── TrackingApiController.cs       ← Real-time GPS tracking API (in-memory simulation)
    │   │
    │   └── Api/                           ← RESTful API Controllers (JSON)
    │       ├── AuthApiController.cs       ← /api/v1/auth (login, register, forgot/reset password)
    │       ├── ProductsApiController.cs   ← /api/v1/products (CRUD, categories, upload image)
    │       ├── UsersApiController.cs      ← /api/v1/users (CRUD, stats, roles)
    │       ├── InvoicesApiController.cs   ← /api/v1/invoices (CRUD, summary, batch delete)
    │       ├── EmailsApiController.cs     ← /api/v1/emails (CRUD, batch, star, read, move, search)
    │       ├── KanbanApiController.cs     ← /api/v1/kanban (board, columns, tasks, move)
    │       ├── CalendarApiController.cs   ← /api/v1/calendar (events CRUD)
    │       ├── DashboardApiController.cs  ← /api/v1/dashboard (stats, chart-data)
    │       ├── ContactApiController.cs    ← /api/v1/contact (messages CRUD)
    │       └── LandingApiController.cs    ← /api/v1/landing (features, testimonials, team, pricing, faqs, stats)
    │
    ├── Views/
    │   ├── _ViewImports.cshtml            ← @using, @addTagHelper
    │   ├── _ViewStart.cshtml              ← Default layout = _Layout
    │   │
    │   ├── Shared/
    │   │   ├── _Layout.cshtml             ← Layout cho Landing Page (public)
    │   │   ├── _AdminLayout.cshtml        ← Layout cho Admin Dashboard (sidebar + topbar)
    │   │   ├── _AuthLayout.cshtml         ← Layout cho Auth pages (Login, Register)
    │   │   ├── Error.cshtml               ← Trang lỗi
    │   │   └── _ValidationScriptsPartial.cshtml
    │   │
    │   ├── Home/
    │   │   ├── Index.cshtml               ← Landing page chính
    │   │   └── Pricing.cshtml             ← Trang giá (pricing page)
    │   │
    │   ├── Account/
    │   │   ├── Login.cshtml               ← Trang đăng nhập
    │   │   ├── Register.cshtml            ← Trang đăng ký
    │   │   ├── ForgotPassword.cshtml      ← Quên mật khẩu
    │   │   └── ResetPassword.cshtml       ← Đặt lại mật khẩu
    │   │
    │   ├── Dashboard/
    │   │   └── Index.cshtml               ← Dashboard analytics
    │   │
    │   ├── Shop/
    │   │   ├── Index.cshtml               ← Shop (sản phẩm grid)
    │   │   ├── ProductList.cshtml         ← Danh sách sản phẩm (table, admin)
    │   │   ├── AddProduct.cshtml          ← Form thêm sản phẩm
    │   │   ├── CheckOut.cshtml            ← Trang thanh toán
    │   │   └── Wishlist.cshtml            ← Danh sách yêu thích
    │   │
    │   ├── Email/
    │   │   └── Index.cshtml               ← Email client (Gmail-like UI)
    │   │
    │   ├── Calendar/
    │   │   └── Index.cshtml               ← Calendar (FullCalendar-style)
    │   │
    │   ├── Kanban/
    │   │   └── Index.cshtml               ← Kanban board
    │   │
    │   ├── Invoice/
    │   │   ├── List.cshtml                ← Danh sách hóa đơn
    │   │   ├── Detail.cshtml              ← Chi tiết hóa đơn
    │   │   └── Add.cshtml                 ← Tạo hóa đơn
    │   │
    │   ├── Logistics/
    │   │   ├── Dashboard.cshtml           ← Logistics dashboard
    │   │   └── Fleet.cshtml               ← Fleet tracking (bản đồ real-time)
    │   │
    │   └── User/
    │       └── Index.cshtml               ← Danh sách người dùng
    │
    ├── wwwroot/
    │   ├── favicon.ico
    │   ├── css/                           ← CSS files (per-module)
    │   │   ├── site.css                   ← Landing page styles
    │   │   ├── admin.css                  ← Admin layout (sidebar, topbar)
    │   │   ├── auth.css                   ← Auth pages (login, register)
    │   │   ├── dashboard.css              ← Dashboard page
    │   │   ├── shop.css                   ← Shop page
    │   │   ├── custom-shop.css            ← Shop custom overrides
    │   │   ├── add-product.css            ← Add product form
    │   │   ├── email.css                  ← Email module
    │   │   ├── calendar.css               ← Calendar module
    │   │   ├── kanban.css                 ← Kanban board
    │   │   ├── invoice.css                ← Invoice list
    │   │   ├── invoice-detail.css         ← Invoice detail
    │   │   ├── fleet-tracking.css         ← Fleet tracking page
    │   │   ├── pricing.css                ← Pricing page
    │   │   └── user-list.css              ← User list page
    │   │
    │   ├── js/                            ← JavaScript files (per-module)
    │   │   ├── site.js                    ← Landing page interactions
    │   │   ├── admin.js                   ← Admin layout (sidebar toggle, etc.)
    │   │   ├── auth.js                    ← Auth form logic
    │   │   ├── dashboard.js               ← Dashboard charts & stats (calls /api/v1/dashboard)
    │   │   ├── shop.js                    ← Shop + Product CRUD (calls /api/v1/products)
    │   │   ├── email.js                   ← Email client logic (calls /api/v1/emails)
    │   │   ├── calendar.js                ← Calendar logic (calls /api/v1/calendar)
    │   │   ├── kanban.js                  ← Kanban board logic (calls /api/v1/kanban)
    │   │   ├── invoice.js                 ← Invoice logic (calls /api/v1/invoices)
    │   │   ├── fleet-tracking.js          ← Fleet map + tracking (Leaflet.js, calls /api/tracking)
    │   │   ├── fleet-data.js              ← Fleet static data
    │   │   └── user-list.js               ← User list logic (calls /api/v1/users)
    │   │
    │   ├── images/                        ← Hình ảnh (products, avatars, etc.)
    │   └── lib/                           ← Thư viện JS (jQuery, Bootstrap, jQuery Validation)
    │
    ├── Migrations/                        ← EF Core migrations
    ├── fix_schema.sql                     ← SQL script sửa schema DB
    └── chatbot-training-data.md           ← Dữ liệu huấn luyện chatbot
```

---

## Cách chạy dự án

### Yêu cầu
- .NET SDK 10.0+
- SQL Server (Express hoặc full) đang chạy
- Visual Studio 2024+ hoặc VS Code

### Các bước

```bash
# 1. Clone repository
git clone <repo-url>
cd WEB_Nangcao/landing-page

# 2. Cấu hình connection string trong appsettings.json
# Sửa "Server=..." cho phù hợp máy bạn

# 3. Restore packages
dotnet restore

# 4. Chạy ứng dụng (tự tạo DB và seed data)
dotnet run

# Hoặc với hot reload:
dotnet watch run
```

**Lưu ý:** Khi khởi động, `Program.cs` sẽ tự động gọi `DbSeeder.SeedAsync()` để seed dữ liệu Vehicles và Shipments.

---

## Cấu hình cơ sở dữ liệu

**File:** `appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=LAPTOP-CHQJIGQD\\SQLEXPRESS;Database=AdminShopDB;Trusted_Connection=True;MultipleActiveResultSets=True;TrustServerCertificate=True"
  }
}
```

- **Server:** SQL Server Express (thay đổi theo máy)
- **Database:** `AdminShopDB`
- **Authentication:** Windows Authentication (Trusted_Connection)

---

## Kiến trúc ứng dụng

```
┌─────────────────────────────────────────────────────┐
│                    Browser (Client)                  │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────┐ │
│  │  Razor Views  │  │  JavaScript   │  │   CSS    │ │
│  │  (.cshtml)    │  │  (fetch API)  │  │          │ │
│  └───────┬──────┘  └───────┬───────┘  └──────────┘ │
└──────────┼─────────────────┼────────────────────────┘
           │                 │
           ▼                 ▼
┌──────────────────┐ ┌──────────────────┐
│  MVC Controllers │ │  API Controllers │
│  (return Views)  │ │  (return JSON)   │
│  HomeController  │ │  /api/v1/...     │
│  ShopController  │ │  ProductsApi     │
│  DashboardCtrl   │ │  UsersApi        │
│  ...             │ │  EmailsApi       │
└────────┬─────────┘ │  InvoicesApi     │
         │           │  KanbanApi       │
         │           │  CalendarApi     │
         │           │  DashboardApi    │
         │           │  AuthApi         │
         │           │  ContactApi      │
         │           │  LandingApi      │
         │           └────────┬─────────┘
         │                    │
         ▼                    ▼
┌──────────────────────────────────────┐
│        ApplicationDbContext          │
│   (Entity Framework Core 10)        │
│   - DbSets (22 tables)              │
│   - Fluent API relationships         │
│   - Unique indexes                   │
│   - Global query filters (soft del)  │
└──────────────────┬───────────────────┘
                   │
                   ▼
┌──────────────────────────────────────┐
│        SQL Server (MSSQL Express)    │
│        Database: AdminShopDB         │
└──────────────────────────────────────┘
```

### Luồng dữ liệu:
1. **Server-side rendering (SSR):** MVC Controllers query DB → truyền data qua `ViewBag` / `Model` → Razor View render HTML.
2. **Client-side (SPA-like):** JavaScript `fetch()` gọi API Controllers → nhận JSON → thao tác DOM trực tiếp (không dùng framework SPA).

---

## Database Schema (Models)

### Namespace: `FrestLandingPage.Models`

### 1. User & RBAC

#### `User` (Table: `Users`)
| Column | Type | Constraint | Description |
|---|---|---|---|
| Id | int | PK, Identity | |
| Username | nvarchar(50) | Required, Unique | |
| Email | nvarchar(100) | Required, Unique, EmailAddress | |
| PasswordHash | nvarchar(256) | Required | SHA256 hoặc BCrypt |
| FullName | nvarchar(100) | Nullable | |
| Phone | nvarchar(20) | Nullable | |
| AvatarUrl | nvarchar(500) | Nullable | |
| Department | nvarchar(100) | Nullable | |
| JobTitle | nvarchar(100) | Nullable | |
| Company | nvarchar(100) | Nullable | |
| Country | nvarchar(100) | Nullable | |
| Plan | nvarchar(50) | Nullable | Basic, Company, Enterprise, Team |
| Billing | nvarchar(50) | Nullable | Auto Debit, Manual - Paypal, Manual - Cash |
| Status | nvarchar(20) | Default: "Active" | Active, Inactive, Pending |
| IsActive | bool | Default: true | |
| IsDeleted | bool | Default: false | Soft delete flag |
| CreatedAt | DateTime | Default: UtcNow | |
| UpdatedAt | DateTime? | Nullable | |
| LastLoginAt | DateTime? | Nullable | |
| RoleId | int? | FK → Roles.Id | |
| CreatedBy | int? | FK → Users.Id (self-ref) | |

**Navigation:** Role, Creator, CustomerOrders, Addresses, CustomerInvoices, CalendarEvents, Emails, KanbanAssignments, CreatedKanbanTasks, ContactMessages

**Query Filter:** `HasQueryFilter(u => !u.IsDeleted)` — tự động loại bỏ users đã xóa mềm.

#### `Role` (Table: `Roles`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| Name | nvarchar(50) | Required, Unique |
| Description | nvarchar(200) | Nullable |
| CreatedAt | DateTime | |

**Navigation:** Users, RolePermissions

#### `Permission` (Table: `Permissions`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| Name | nvarchar(100) | Required, Unique |
| Description | nvarchar(200) | Nullable |
| Module | nvarchar(50) | Nullable (e.g., "Users", "Invoice", "eCommerce") |
| CreatedAt | DateTime | |

#### `RolePermission` (Table: `RolePermissions`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| RoleId | int | FK → Roles.Id |
| PermissionId | int | FK → Permissions.Id |

**Composite Unique Index:** `(RoleId, PermissionId)`

---

### 2. E-Commerce

#### `Category` (Table: `Categories`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| Name | nvarchar(100) | Required, Unique |
| Description | nvarchar(500) | Nullable |
| ParentCategoryId | int? | FK → Categories.Id (self-ref hierarchy) |
| SortOrder | int | Default: 0 |
| IsActive | bool | Default: true |
| CreatedAt | DateTime | |

**Navigation:** ParentCategory, SubCategories, Products

#### `Product` (Table: `Products`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| Code | nvarchar(20) | Required, Unique |
| Name | nvarchar(200) | Required |
| Description | nvarchar(1000) | |
| CategoryId | int? | FK → Categories.Id |
| Image | nvarchar(500) | URL hoặc base64 |
| Price | decimal(18,2) | |
| Stock | int | |
| SKU | nvarchar(50) | |
| Qty | int | |
| Status | nvarchar(20) | Default: "Publish" |
| Material | nvarchar(100) | |
| Dimensions | nvarchar(50) | |
| Color | nvarchar(50) | |
| Rating | double | |
| IsDeleted | bool | Soft delete |
| CreatedBy | int? | FK → Users.Id |
| CreatedAt / UpdatedAt | DateTime | |

**Query Filter:** `HasQueryFilter(p => !p.IsDeleted)`

#### `Order` (Table: `Orders`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| CustomerId | int | FK → Users.Id (Required) |
| ShippingAddressId | int? | FK → Addresses.Id |
| OrderDate | DateTime | |
| TotalAmount | decimal(18,2) | |
| Status | nvarchar(20) | Default: "Pending" |
| Notes | nvarchar(max) | Nullable |
| IsDeleted | bool | Soft delete |
| CreatedBy | int? | FK → Users.Id |

**Query Filter:** `HasQueryFilter(o => !o.IsDeleted)`

#### `OrderItem` (Table: `OrderItems`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| OrderId | int | FK → Orders.Id (Cascade delete) |
| ProductId | int | FK → Products.Id (Restrict) |
| Price | decimal(18,2) | |
| Quantity | int | |

**Computed:** `TotalPrice => Price * Quantity` (NotMapped)

#### `Address` (Table: `Addresses`)
| Column | Type |
|---|---|
| Id | int (PK) |
| UserId | int (FK → Users.Id, Cascade) |
| Street, City, State, ZipCode, Country | nvarchar |

---

### 3. Invoice

#### `Invoice` (Table: `Invoices`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| InvoiceNumber | nvarchar(20) | Required, Unique (e.g., "INV-0001") |
| CustomerId | int | FK → Users.Id |
| OrderId | int? | FK → Orders.Id (1-to-1 optional) |
| CreatedByUserId | int | FK → Users.Id |
| Status | nvarchar(20) | draft, sent, paid, partial, overdue, cancelled |
| Total | decimal(18,2) | |
| PaidAmount | decimal(18,2) | Default: 0 |
| IssuedDate | DateTime | |
| DueDate | DateTime? | |
| Notes | nvarchar(max) | |
| IsDeleted | bool | Soft delete |

**Computed (NotMapped):**
- `Balance => Total - PaidAmount`
- `BalanceStatus => Balance <= 0 ? "paid" : "unpaid"`

**Query Filter:** `HasQueryFilter(i => !i.IsDeleted)`

#### `InvoiceItem` (Table: `InvoiceItems`)
| Column | Type |
|---|---|
| Id | int (PK) |
| InvoiceId | int (FK → Invoices.Id, Cascade) |
| ProductId | int? (FK → Products.Id, nullable) |
| Description | nvarchar(500) |
| Quantity | int |
| UnitPrice | decimal(18,2) |

**Computed:** `TotalPrice => Quantity * UnitPrice` (NotMapped)

---

### 4. Email

#### `Email` (Table: `Emails`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| UserId | int? | FK → Users.Id (mailbox owner) |
| Sender | nvarchar(100) | Required |
| SenderEmail | nvarchar(200) | Required, EmailAddress |
| AvatarUrl | nvarchar(500) | |
| RecipientName | nvarchar(100) | |
| RecipientEmail | nvarchar(200) | |
| CcEmails | nvarchar(200) | |
| BccEmails | nvarchar(200) | |
| Subject | nvarchar(500) | Required |
| Preview | nvarchar(1000) | |
| Body | nvarchar(max) | HTML content |
| Date | DateTime | |
| IsUnread | bool | Default: true |
| IsStarred | bool | Default: false |
| Folder | nvarchar(50) | Default: "inbox" (inbox/sent/draft/spam/trash) |
| IsDeleted | bool | Soft delete |

**Query Filter:** `HasQueryFilter(e => !e.IsDeleted)` — Trash folder uses `IgnoreQueryFilters()`.

#### `EmailAttachment` (Table: `EmailAttachments`)
| Column | Type |
|---|---|
| Id | int (PK) |
| EmailId | int (FK → Emails.Id, Cascade) |
| FileName | nvarchar |
| FileSize | long |
| FileType | nvarchar |

#### `EmailLabel` (Table: `EmailLabels`)
| Column | Type |
|---|---|
| Id | int (PK) |
| EmailId | int (FK → Emails.Id, Cascade) |
| Label | nvarchar (work, company, important, private) |

**Composite Unique Index:** `(EmailId, Label)`

---

### 5. Kanban

#### `KanbanColumn` (Table: `KanbanColumns`)
| Column | Type |
|---|---|
| Id | int (PK) |
| Title | nvarchar |
| SortOrder | int |

#### `KanbanTask` (Table: `KanbanTasks`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| Title | nvarchar(200) | Required |
| Label | nvarchar(50) | Default: "UX" |
| Image | nvarchar(500) | Nullable |
| Views | int | |
| Comments | int | |
| DueDate | DateTime? | |
| Description | nvarchar(2000) | |
| SortOrder | int | |
| ColumnId | int | FK → KanbanColumns.Id |
| CreatedByUserId | int? | FK → Users.Id |

#### `KanbanTaskAssignee` (Table: `KanbanTaskAssignees`)
| Column | Type |
|---|---|
| Id | int (PK) |
| KanbanTaskId | int (FK → KanbanTasks.Id, Cascade) |
| UserId | int (FK → Users.Id, Cascade) |

**Composite Unique Index:** `(KanbanTaskId, UserId)`

---

### 6. Calendar

#### `CalendarEvent` (Table: `CalendarEvents`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| UserId | int? | FK → Users.Id |
| Title | nvarchar(200) | Required |
| StartDate | DateTime | |
| EndDate | DateTime | |
| Label | nvarchar(30) | Default: "personal" (personal, business, family, holiday) |
| AllDay | bool | |
| Url | nvarchar(500) | |
| Location | nvarchar(200) | |
| Description | nvarchar(2000) | |

---

### 7. Logistics

#### `Vehicle` (Table: `Vehicles`)
| Column | Type | Constraint |
|---|---|---|
| Id | int | PK |
| VehicleId | nvarchar(50) | Required, Unique (e.g., "VN-342808") |
| Name | nvarchar(100) | Required |
| Latitude / Longitude | double | Vị trí hiện tại |
| DestLatitude / DestLongitude | double? | Vị trí đích |
| DestLocation | nvarchar(200) | Tên điểm đến |
| Location | nvarchar(200) | Tên vị trí hiện tại |
| StartingRoute / EndingRoute | nvarchar(200) | |
| Status | nvarchar(50) | Đang vận chuyển, Đang tải hàng, Đang dỡ hàng, Đang chờ |
| Progress | int | 0-100% |

#### `Shipment` (Table: `Shipments`)
| Column | Type |
|---|---|
| Id | int (PK) |
| ShipmentId | nvarchar(50) (Required, Unique) |
| Description | nvarchar(200) |
| Origin / Destination | nvarchar(200) |
| Status | nvarchar(50) |
| Value | decimal |
| ShipmentDate / DeliveryDate | DateTime |
| VehicleId | int? |

---

### 8. Landing Page CMS

| Model | Table | Mô tả |
|---|---|---|
| Feature | Features | Tính năng hiển thị trang chủ (Icon, Color, Title, Description) |
| Testimonial | Testimonials | Đánh giá khách hàng (Text, Name, Role, Initials, AvatarGradient) |
| PricingPlan | PricingPlans | Gói giá (Name, MonthlyPrice, AnnualPrice, Page, IsPopular) |
| PricingFeature | PricingFeatures | Tính năng mỗi gói (Text, IsIncluded, FK → PricingPlans) |
| ComparisonFeature | ComparisonFeatures | Bảng so sánh (Category, FeatureName, Basic/Pro/Enterprise values) |
| FAQ | FAQs | Câu hỏi thường gặp (Question, Answer, Page) |
| Stat | Stats | Thống kê trang chủ (Icon, Value, Suffix, Label) |
| ContactMessage | ContactMessages | Tin nhắn liên hệ (Name, Email, Message, IsRead) |

---

## Entity Relationships

```
Users ──┬── 1:N ── Orders (Customer)
        ├── 1:N ── Addresses
        ├── 1:N ── Invoices (Customer)
        ├── 1:N ── Emails (Mailbox Owner)
        ├── 1:N ── CalendarEvents
        ├── 1:N ── KanbanTasks (Creator)
        ├── M:N ── KanbanTasks (via KanbanTaskAssignees)
        ├── 1:N ── ContactMessages
        └── N:1 ── Roles
                    └── M:N ── Permissions (via RolePermissions)

Categories ── Self-referencing (ParentCategoryId)
           └── 1:N ── Products

Products ──┬── 1:N ── OrderItems
           └── 1:N ── InvoiceItems

Orders ──┬── 1:N ── OrderItems
         └── 1:1 ── Invoices (optional)

Invoices ── 1:N ── InvoiceItems

Emails ──┬── 1:N ── EmailAttachments
         └── 1:N ── EmailLabels

KanbanColumns ── 1:N ── KanbanTasks ── 1:N ── KanbanTaskAssignees
```

### Delete Behaviors
| Relationship | Delete Behavior |
|---|---|
| User → Role | SetNull |
| User → Creator | NoAction |
| Address → User | Cascade |
| Product → Category | SetNull |
| Product → Creator | NoAction |
| Order → Customer | Restrict |
| Order → ShippingAddress | NoAction |
| OrderItem → Order | Cascade |
| OrderItem → Product | Restrict |
| Invoice → Customer | Restrict |
| Invoice → Order | NoAction |
| InvoiceItem → Invoice | Cascade |
| Email → User | SetNull |
| EmailLabel → Email | Cascade |
| EmailAttachment → Email | Cascade |
| CalendarEvent → User | SetNull |
| KanbanTaskAssignee → Task | Cascade |
| KanbanTaskAssignee → User | Cascade |
| KanbanTask → Creator | NoAction |

---

## Layouts & Views

### 3 Layouts chính

| Layout | File | Sử dụng cho |
|---|---|---|
| **_Layout** | `Views/Shared/_Layout.cshtml` | Landing page (public) — navigation, hero, footer |
| **_AdminLayout** | `Views/Shared/_AdminLayout.cshtml` | Admin dashboard — sidebar + topbar + page content |
| **_AuthLayout** | `Views/Shared/_AuthLayout.cshtml` | Authentication pages — centered card layout |

### Cách chọn layout trong View:
```cshtml
@{ Layout = "~/Views/Shared/_AdminLayout.cshtml"; }
```

### Admin Sidebar Navigation Structure:
```
Dashboards → Analytics, eCommerce
Front Pages → Landing, Login, Register, Pricing, Payment, Checkout
─── APPS & PAGES ───
Email
Calendar
Kanban
eCommerce → Shop, Products (Product List, Add Product), Wishlist, Checkout
Logistics → Dashboard, Fleet
Invoice
Users → List, View
Roles & Permissions → Roles, Permissions
Pages → Account Settings, Profile, FAQ
```

---

## Controllers (MVC)

### Page Controllers (Return Views)

| Controller | Route | Actions | Layout |
|---|---|---|---|
| `HomeController` | `/`, `/Home` | Index, Pricing, Contact (POST) | _Layout |
| `AccountController` | `/Account` | Login (GET/POST), Register (GET/POST), ForgotPassword, ResetPassword | _AuthLayout |
| `DashboardController` | `/Dashboard` | Index | _AdminLayout |
| `ShopController` | `/Shop` | Index, ProductList, AddProduct, Cart, CheckOut, Wishlist, AddToCart, AddToCartAPI, AddToWishlistAPI, RemoveFromWishlistAPI, ProcessOrder | _AdminLayout |
| `EmailController` | `/Email` | Index | _AdminLayout |
| `CalendarController` | `/Calendar` | Index | _AdminLayout |
| `KanbanController` | `/Kanban` | Index | _AdminLayout |
| `InvoiceController` | `/Invoice` | List, Detail(id), Add | _AdminLayout |
| `LogisticsController` | `/Logistics` | Dashboard, Fleet + API endpoints cho Vehicles/Shipments | _AdminLayout |
| `UserController` | `/User` | Index | _AdminLayout |

### Lưu ý quan trọng:
- **ShopController** sử dụng **static in-memory** cho Cart và Wishlist (không persist qua DB). Trong production cần chuyển sang Session hoặc DB.
- **AccountController** dùng **SHA256 + salt** để hash password (khác với AuthApiController dùng BCrypt).
- **LogisticsController** chứa cả View actions VÀ API endpoints (GetVehicles, GetShipments, CRUD) — đây là pattern không chuẩn, nên tách ra.

---

## REST API Endpoints

### Base URL: `/api/v1`

### Authentication — `/api/v1/auth`
| Method | Endpoint | Description | Request Body |
|---|---|---|---|
| POST | `/auth/login` | Đăng nhập (BCrypt verify) | `{ email, password, rememberMe }` |
| POST | `/auth/register` | Đăng ký (BCrypt hash) | `{ username, email, password, fullName }` |
| POST | `/auth/forgot-password` | Quên mật khẩu | `{ email }` |
| POST | `/auth/reset-password` | Đặt lại mật khẩu | `{ email, newPassword, confirmPassword }` |

### Products — `/api/v1/products`
| Method | Endpoint | Description | Query Params |
|---|---|---|---|
| GET | `/products` | List (paginated, filterable, sortable) | `page, pageSize, categoryId, status, search, sortBy, sortDir` |
| GET | `/products/{id}` | Get by ID | |
| POST | `/products` | Create | Body: `CreateProductDto` |
| PUT | `/products/{id}` | Update | Body: `CreateProductDto` |
| DELETE | `/products/{id}` | Soft delete | |
| GET | `/products/categories` | List all categories | |
| POST | `/products/upload-image` | Upload product image | FormData: `file` (max 5MB, jpeg/png/gif/webp/svg) |

**Response format:** `{ data: {...}, pagination: { currentPage, pageSize, totalCount, totalPages } }`

### Users — `/api/v1/users`
| Method | Endpoint | Description | Query Params |
|---|---|---|---|
| GET | `/users` | List (paginated, filterable) | `role, plan, status, search, page, pageSize` |
| GET | `/users/stats` | User statistics | |
| GET | `/users/{id}` | Get by ID | |
| POST | `/users` | Create user | Body: `CreateUserDto` |
| PUT | `/users/{id}` | Update user | Body: `UpdateUserDto` |
| DELETE | `/users/{id}` | Soft delete | |
| GET | `/users/roles` | List all roles (for dropdowns) | |

### Invoices — `/api/v1/invoices`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/invoices` | List (paginated, sortable) — params: `page, pageSize, status, search, sortBy, sortDir` |
| GET | `/invoices/{id}` | Detail with items |
| POST | `/invoices` | Create — Body: `CreateInvoiceDto` |
| PUT | `/invoices/{id}` | Update — Body: `UpdateInvoiceDto` |
| DELETE | `/invoices/{id}` | Soft delete |
| DELETE | `/invoices` | Batch soft delete — Body: `[id1, id2, ...]` |
| GET | `/invoices/summary` | Summary statistics |

### Emails — `/api/v1/emails`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/emails` | List — params: `folder, label, search, starred` |
| GET | `/emails/counts` | Folder/label counts |
| GET | `/emails/{id}` | Get by ID |
| POST | `/emails` | Create/send — Body: `CreateEmailDto` |
| PUT | `/emails/{id}` | Update (star, read, folder, labels) — Body: `EmailUpdateDto` |
| DELETE | `/emails/{id}` | Soft delete (move to trash) |
| DELETE | `/emails/{id}/permanent` | Permanent delete |
| PATCH | `/emails/{id}/restore` | Restore from trash |
| PATCH | `/emails/{id}/star` | Toggle star |
| PATCH | `/emails/{id}/read` | Toggle read/unread |
| PATCH | `/emails/{id}/move` | Move to folder — Body: `{ folder }` |
| POST | `/emails/batch-delete` | Batch delete — Body: `{ ids: [...] }` |
| POST | `/emails/batch-read` | Batch mark read — Body: `{ ids: [...] }` |
| POST | `/emails/batch-move` | Batch move — Body: `{ ids: [...], folder }` |
| GET | `/emails/users/search` | Search users for compose — params: `q` |

### Kanban — `/api/v1/kanban`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/kanban/board` | Full board (columns + tasks + assignees) |
| POST | `/kanban/columns` | Create column — Body: `{ title }` |
| PUT | `/kanban/columns/{id}` | Rename column |
| DELETE | `/kanban/columns/{id}` | Delete column (cascade tasks) |
| POST | `/kanban/tasks` | Create task — Body: `KanbanTaskDto` |
| PUT | `/kanban/tasks/{id}` | Update task |
| PATCH | `/kanban/tasks/{id}/move` | Move task to column — Body: `{ targetColumnId }` |
| DELETE | `/kanban/tasks/{id}` | Delete task |

### Calendar — `/api/v1/calendar`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/calendar/events` | List events — params: `start, end, label` |
| GET | `/calendar/events/{id}` | Get event by ID |
| POST | `/calendar/events` | Create event — Body: `CalendarEventDto` |
| PUT | `/calendar/events/{id}` | Update event |
| DELETE | `/calendar/events/{id}` | Delete event (hard delete) |

### Dashboard — `/api/v1/dashboard`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Aggregated stats (products, orders, invoices, emails, users) |
| GET | `/dashboard/chart-data` | Monthly revenue chart data + category breakdown |

### Contact — `/api/v1/contact`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/contact` | Submit contact message |
| GET | `/contact` | List messages — params: `isRead` |
| PATCH | `/contact/{id}/read` | Mark as read |
| DELETE | `/contact/{id}` | Delete message (hard) |

### Landing CMS — `/api/v1/landing`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/landing/features` | Landing page features |
| GET | `/landing/testimonials` | Testimonials |
| GET | `/landing/team` | Team members (from Users with Admin/Manager/Staff roles) |
| GET | `/landing/pricing?page=home` | Pricing plans |
| GET | `/landing/faqs?page=home` | FAQs |
| GET | `/landing/stats` | Statistics |

### Tracking (Real-time GPS Simulation) — `/api/tracking`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tracking/vehicles` | All vehicle positions (in-memory, simulated movement) |
| GET | `/api/tracking/vehicles/{vehicleId}/position` | Single vehicle position |

### Logistics (Mixed MVC+API) — `/Logistics`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/Logistics/GetVehicles` | List vehicles from DB |
| GET | `/Logistics/GetVehicle/{id}` | Get vehicle |
| POST | `/Logistics/CreateVehicle` | Create vehicle |
| PUT | `/Logistics/UpdateVehicle/{id}` | Update vehicle |
| DELETE | `/Logistics/DeleteVehicle/{id}` | Delete vehicle (hard) |
| GET | `/Logistics/GetShipments` | List shipments |
| POST | `/Logistics/CreateShipment` | Create shipment |
| GET | `/Logistics/GetDashboardStats` | Logistics stats |

---

## Frontend (JavaScript & CSS)

### JavaScript Files — Pattern chung

Mỗi module admin có một file JS riêng hoạt động theo pattern:

```javascript
// 1. DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});

// 2. Fetch data from API
async function loadData() {
    const response = await fetch('/api/v1/MODULE_NAME?params');
    const json = await response.json();
    renderUI(json.data);
}

// 3. Render UI (DOM manipulation)
function renderUI(data) {
    const container = document.getElementById('...');
    container.innerHTML = data.map(item => `<div>...</div>`).join('');
}

// 4. CRUD operations
async function createItem(data) {
    await fetch('/api/v1/MODULE_NAME', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}
```

### JS Files Chi Tiết

| File | Size | Module | API sử dụng | Chức năng chính |
|---|---|---|---|---|
| `site.js` | 10KB | Landing Page | — | Animations, scroll effects, counter, navbar |
| `admin.js` | 4.5KB | Admin Layout | — | Sidebar toggle/pin, submenu, responsive |
| `auth.js` | 3KB | Auth | `/api/v1/auth` | Form validation, login/register |
| `dashboard.js` | 7KB | Dashboard | `/api/v1/dashboard` | Stats cards, charts (ApexCharts-like) |
| `shop.js` | 42KB | eCommerce | `/api/v1/products` | Product grid, filters, CRUD, add product form |
| `email.js` | 50KB | Email | `/api/v1/emails` | Email list, compose, read, folders, labels, batch ops |
| `calendar.js` | 25KB | Calendar | `/api/v1/calendar` | Calendar grid, event CRUD, filters |
| `kanban.js` | 21KB | Kanban | `/api/v1/kanban` | Board render, drag-drop, task CRUD |
| `invoice.js` | 32KB | Invoice | `/api/v1/invoices` | Invoice list, detail, create, filters |
| `fleet-tracking.js` | 27KB | Logistics | `/api/tracking` | Leaflet.js map, real-time vehicle tracking |
| `fleet-data.js` | 9.5KB | Logistics | — | Static fleet data/config |
| `user-list.js` | 19KB | Users | `/api/v1/users` | User table, filters, CRUD modal, stats cards |

### CSS Files

Mỗi module có file CSS riêng, được load trong View qua `@section Styles`:

```cshtml
@section Styles {
    <link rel="stylesheet" href="~/css/module-name.css" asp-append-version="true" />
}
```

| File | Description |
|---|---|
| `site.css` (36KB) | Landing page — hero, features, testimonials, pricing, footer |
| `admin.css` (14KB) | Sidebar, topbar, page-content layout |
| `auth.css` (10KB) | Auth pages — centered card, gradient bg |
| `dashboard.css` (5.6KB) | Stats cards, charts containers |
| `shop.css` (25KB) | Product grid, filters, product cards |
| `custom-shop.css` (11KB) | Shop overrides |
| `add-product.css` (7.8KB) | Add product form |
| `email.css` (33KB) | Email sidebar, list, detail, compose |
| `calendar.css` (24KB) | Calendar grid, events, sidebar |
| `kanban.css` (18KB) | Kanban columns, cards, drag-drop |
| `invoice.css` (18KB) | Invoice list table, filters |
| `invoice-detail.css` (8KB) | Invoice detail page |
| `fleet-tracking.css` (15KB) | Map container, vehicle list, tracking UI |
| `pricing.css` (13KB) | Pricing page cards, comparison table |
| `user-list.css` (18KB) | User table, stat cards, modal |

---

## Database Seeder

**File:** `Data/DbSeeder.cs`

Chạy tự động khi app khởi động (trong `Program.cs`):

```csharp
await DbSeeder.SeedAsync(context);
```

**Dữ liệu seed:**
- **6 Vehicles:** Scania, Volvo, Mercedes, MAN, Iveco, DAF — với tọa độ GPS và trạng thái khác nhau
- **4 Shipments:** Các lô hàng mẫu (điện tử, y tế, may mặc, thực phẩm)

**Lưu ý:** Seed chỉ chạy khi bảng trống (`if (!await context.Vehicles.AnyAsync())`). Các bảng khác (Users, Roles, Products, etc.) cần được seed thủ công qua SQL scripts hoặc qua API.

---

## Soft Delete & Global Query Filters

Các entity có soft delete được cấu hình Global Query Filter trong `ApplicationDbContext.OnModelCreating()`:

```csharp
modelBuilder.Entity<User>().HasQueryFilter(u => !u.IsDeleted);
modelBuilder.Entity<Product>().HasQueryFilter(p => !p.IsDeleted);
modelBuilder.Entity<Order>().HasQueryFilter(o => !o.IsDeleted);
modelBuilder.Entity<Invoice>().HasQueryFilter(i => !i.IsDeleted);
modelBuilder.Entity<Email>().HasQueryFilter(e => !e.IsDeleted);
```

**Cách bỏ qua filter** (khi cần query cả deleted items):
```csharp
_context.Products.IgnoreQueryFilters().Where(...)
```

Được sử dụng trong: Trash email, permanent delete, restore.

---

## Quy ước & Patterns trong code

### 1. API Response Format
```json
// Success - List
{ "data": [...], "total": 10, "page": 1, "pageSize": 10, "totalPages": 1 }

// Success - Single
{ "data": { ... } }

// Success - Action
{ "message": "Created successfully", "data": { "id": 1 } }

// Error
{ "error": "Not found" }
{ "error": "Invalid data", "details": { ... } }
```

### 2. Controller Naming
- **MVC Controllers:** `XxxController` → trả về `View()`
- **API Controllers:** `XxxApiController` → trả về `Ok()`, `NotFound()`, `BadRequest()`
- API Controllers có attribute: `[Route("api/v1/xxx")]`, `[ApiController]`

### 3. DTO Pattern
DTOs được khai báo trong cùng file với API Controller:
```csharp
// Cuối file XxxApiController.cs
public class CreateXxxDto { ... }
public class UpdateXxxDto { ... }
```

### 4. Pagination Pattern
```csharp
var totalCount = await query.CountAsync();
var items = await query
    .Skip((page - 1) * pageSize)
    .Take(pageSize)
    .ToListAsync();
```

### 5. Sorting Pattern
```csharp
query = sortBy.ToLower() switch
{
    "name" => sortDir == "asc" ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name),
    _ => query.OrderByDescending(p => p.CreatedAt),
};
```

### 6. View ↔ API Communication
- Views KHÔNG nhận data từ Controller (trừ Landing Page)
- JavaScript trong View gọi API qua `fetch()` và render DOM
- Admin pages hoạt động theo kiểu **SPA-like** (Single Page Application behavior) nhưng không dùng framework SPA

### 7. Password Hashing (⚠️ Không nhất quán)
- `AccountController` dùng SHA256 + salt "FrestSalt2024"
- `AuthApiController` dùng BCrypt.Net
- `UsersApiController.Create()` dùng SHA256 (không salt)
- **Cần thống nhất** sang BCrypt cho tất cả.

---

## Tình trạng hiện tại & Hạn chế

### ✅ Đã hoàn thành
- Landing Page + Pricing Page (full CMS từ DB)
- Auth pages (Login, Register, Forgot/Reset Password)
- Dashboard analytics (stats + charts từ API)
- eCommerce: Shop, Product List, Add Product, Wishlist, Checkout
- Email module (full CRUD, folders, labels, compose, batch operations)
- Calendar module (CRUD events)
- Kanban board (columns, tasks, assignees, move)
- Invoice module (list, detail, create)
- Logistics: Dashboard stats + Fleet Tracking (Leaflet.js, GPS simulation)
- User management (list, create, edit, delete, filters)
- REST API đầy đủ cho tất cả modules

### ⚠️ Hạn chế / Cần cải thiện
1. **Không có Authentication middleware** — Chưa có JWT token hoặc Cookie Authentication, các API endpoint chưa được bảo vệ
2. **Cart/Wishlist in-memory** — Sử dụng `static List<>` thay vì Session hoặc DB, sẽ mất khi restart
3. **Password inconsistency** — Cần thống nhất SHA256 → BCrypt
4. **LogisticsController** trộn API và MVC actions — Nên tách riêng
5. **Tracking API** dùng in-memory dictionary — Không persist, chỉ phù hợp demo
6. **Roles & Permissions pages** chưa có UI (chỉ có sidebar link)
7. **Account Settings, Profile** pages chưa có UI
8. **Image upload** chỉ dành cho Products — Chưa có cho User avatar
9. **Không có real-time** (WebSocket/SignalR) cho email/kanban notifications
10. **DbSeeder** chỉ seed Vehicles/Shipments — Các bảng khác cần seed thủ công
11. **Order.CustomerId** required nhưng guest checkout ghi info vào Notes (workaround)

### 📁 SQL Scripts có sẵn
- `fix_schema.sql` — Script sửa schema DB (thêm cột, tạo bảng thiếu, fix FK)
- `add-logistics-tables.sql` — Script tạo bảng Vehicles và Shipments

---

## Quick Reference — Tóm tắt nhanh cho AI

### Khi thêm module mới:
1. Tạo Model trong `Models/` — kế thừa pattern hiện có (Id, CreatedAt, UpdatedAt, soft delete nếu cần)
2. Thêm `DbSet<>` trong `ApplicationDbContext.cs`
3. Cấu hình relationships trong `OnModelCreating()`
4. Tạo API Controller trong `Controllers/Api/` — route `/api/v1/xxx`, kế thừa `ControllerBase`
5. Tạo MVC Controller trong `Controllers/` — return View
6. Tạo View trong `Views/Xxx/` — sử dụng `_AdminLayout`
7. Tạo JS file trong `wwwroot/js/` — fetch API và render DOM
8. Tạo CSS file trong `wwwroot/css/`

### Khi sửa DB schema:
1. Sửa Model class
2. Cập nhật `ApplicationDbContext` nếu cần
3. Chạy `dotnet ef migrations add MigrationName`
4. Hoặc viết SQL script thủ công

### Connection info:
- **DB:** MSSQL Express, Database: `AdminShopDB`
- **Dev URL:** `http://localhost:5000` hoặc `https://localhost:5001` (Kestrel default)
- **Admin Dashboard:** `/Dashboard`
- **Landing Page:** `/`
