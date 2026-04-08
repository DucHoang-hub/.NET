# Hướng Dẫn Migration Database

## Bước 1: Tạo Migration

Mở terminal và chạy lệnh sau để tạo migration:

```bash
dotnet ef migrations add AddLogisticsModels --project landing-page
```

## Bước 2: Cập nhật Database

Sau khi tạo migration thành công, chạy lệnh sau để cập nhật database:

```bash
dotnet ef database update --project landing-page
```

## Bước 3: Kiểm tra Database

Kết nối vào SQL Server và kiểm tra xem các bảng sau đã được tạo:
- Vehicles
- Shipments

## Bước 4: Chạy ứng dụng

```bash
cd landing-page
dotnet run
```

Ứng dụng sẽ tự động seed dữ liệu mẫu khi khởi động lần đầu.

## Lưu ý

- Đảm bảo connection string trong `appsettings.json` đúng với SQL Server của bạn
- Nếu gặp lỗi, kiểm tra xem SQL Server đã chạy chưa
- Dữ liệu mẫu sẽ được tự động thêm vào database khi chạy ứng dụng

## Cấu trúc Database

### Bảng Vehicles
- Id (int, primary key)
- VehicleId (string, unique)
- Name (string)
- Latitude (double)
- Longitude (double)
- DestLatitude (double, nullable)
- DestLongitude (double, nullable)
- DestLocation (string)
- Location (string)
- StartingRoute (string)
- EndingRoute (string)
- Status (string)
- Progress (int)
- CreatedAt (datetime)
- UpdatedAt (datetime, nullable)

### Bảng Shipments
- Id (int, primary key)
- ShipmentId (string, unique)
- Description (string)
- Origin (string)
- Destination (string)
- Status (string)
- Value (decimal)
- ShipmentDate (datetime)
- DeliveryDate (datetime, nullable)
- VehicleId (int, nullable)
- CreatedAt (datetime)
