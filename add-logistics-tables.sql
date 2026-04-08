-- Add Vehicles and Shipments tables to existing database

-- Create Vehicles table if not exists
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Vehicles] (
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [VehicleId] NVARCHAR(50) NOT NULL UNIQUE,
        [Name] NVARCHAR(100) NOT NULL,
        [Latitude] FLOAT NOT NULL,
        [Longitude] FLOAT NOT NULL,
        [DestLatitude] FLOAT NULL,
        [DestLongitude] FLOAT NULL,
        [DestLocation] NVARCHAR(200) NULL,
        [Location] NVARCHAR(200) NULL,
        [StartingRoute] NVARCHAR(200) NULL,
        [EndingRoute] NVARCHAR(200) NULL,
        [Status] NVARCHAR(50) NULL,
        [Progress] INT NOT NULL DEFAULT 0,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME2 NULL
    );
    PRINT 'Vehicles table created successfully';
END
ELSE
BEGIN
    PRINT 'Vehicles table already exists';
END
GO

-- Create Shipments table if not exists
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Shipments]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Shipments] (
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [ShipmentId] NVARCHAR(50) NOT NULL UNIQUE,
        [Description] NVARCHAR(200) NOT NULL,
        [Origin] NVARCHAR(200) NULL,
        [Destination] NVARCHAR(200) NULL,
        [Status] NVARCHAR(50) NULL,
        [Value] DECIMAL(18,2) NOT NULL DEFAULT 0,
        [ShipmentDate] DATETIME2 NOT NULL,
        [DeliveryDate] DATETIME2 NULL,
        [VehicleId] INT NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Shipments table created successfully';
END
ELSE
BEGIN
    PRINT 'Shipments table already exists';
END
GO

-- Insert sample data for Vehicles if table is empty
IF NOT EXISTS (SELECT * FROM [dbo].[Vehicles])
BEGIN
    INSERT INTO [dbo].[Vehicles] ([VehicleId], [Name], [Latitude], [Longitude], [DestLatitude], [DestLongitude], [DestLocation], [Location], [StartingRoute], [EndingRoute], [Status], [Progress], [CreatedAt])
    VALUES 
        ('VN-342808', 'Scania 2021', 21.0285, 105.8542, 20.4464, 106.3369, N'Thái Bình', N'Hà Nội', N'Hà Nội', N'Thái Bình', N'Đang vận chuyển', 72, GETDATE()),
        ('VN-954784', 'Volvo 2019', 20.4464, 106.3369, 21.2819, 105.2281, N'Phú Thọ', N'Thái Bình', N'Thái Bình', N'Phú Thọ', N'Đang tải hàng', 15, GETDATE()),
        ('VN-342809', 'Mercedes 2022', 21.2819, 105.2281, 21.1861, 106.0763, N'Bắc Ninh', N'Phú Thọ', N'Phú Thọ', N'Bắc Ninh', N'Đang vận chuyển', 58, GETDATE()),
        ('VN-745621', 'MAN 2020', 21.1861, 106.0763, 21.0285, 105.8542, N'Hà Nội', N'Bắc Ninh', N'Bắc Ninh', N'Hà Nội', N'Đang dỡ hàng', 92, GETDATE()),
        ('VN-231456', 'Iveco 2021', 21.0195, 105.8632, 20.4464, 106.3369, N'Thái Bình', N'Hà Nội', N'Hà Nội', N'Thái Bình', N'Đang chờ', 0, GETDATE()),
        ('VN-889234', 'DAF 2023', 21.2750, 105.2350, 21.1861, 106.0763, N'Bắc Ninh', N'Phú Thọ', N'Phú Thọ', N'Bắc Ninh', N'Đang vận chuyển', 45, GETDATE());
    PRINT '6 sample vehicles inserted';
END
ELSE
BEGIN
    PRINT 'Vehicles table already has data';
END
GO

-- Insert sample data for Shipments if table is empty
IF NOT EXISTS (SELECT * FROM [dbo].[Shipments])
BEGIN
    INSERT INTO [dbo].[Shipments] ([ShipmentId], [Description], [Origin], [Destination], [Status], [Value], [ShipmentDate], [DeliveryDate], [CreatedAt])
    VALUES 
        ('SH-001', N'Điện tử tiêu dùng', N'Hà Nội', N'Thái Bình', N'Đang vận chuyển', 15000, DATEADD(DAY, -2, GETDATE()), NULL, GETDATE()),
        ('SH-002', N'Thiết bị y tế', N'Thái Bình', N'Phú Thọ', N'Đang chờ', 28000, DATEADD(DAY, -1, GETDATE()), NULL, GETDATE()),
        ('SH-003', N'Hàng may mặc', N'Phú Thọ', N'Bắc Ninh', N'Đang vận chuyển', 12500, DATEADD(DAY, -3, GETDATE()), NULL, GETDATE()),
        ('SH-004', N'Thực phẩm đông lạnh', N'Bắc Ninh', N'Hà Nội', N'Đã giao hàng', 8900, DATEADD(DAY, -5, GETDATE()), DATEADD(DAY, -1, GETDATE()), GETDATE());
    PRINT '4 sample shipments inserted';
END
ELSE
BEGIN
    PRINT 'Shipments table already has data';
END
GO

PRINT 'Script completed successfully!';
