-- ============================================================
-- FIX SCHEMA: Sync DB with EF Core Models
-- ============================================================

-- 1. CREATE MISSING TABLES
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Permissions')
BEGIN
    CREATE TABLE Permissions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(100) NOT NULL,
        Description NVARCHAR(200) NULL,
        Module NVARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
    );
    CREATE UNIQUE INDEX IX_Permissions_Name ON Permissions(Name);
    PRINT 'Created Permissions table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'RolePermissions')
BEGIN
    CREATE TABLE RolePermissions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        RoleId INT NOT NULL,
        PermissionId INT NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_RolePermissions_Role FOREIGN KEY (RoleId) REFERENCES Roles(Id) ON DELETE CASCADE,
        CONSTRAINT FK_RolePermissions_Permission FOREIGN KEY (PermissionId) REFERENCES Permissions(Id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX IX_RolePermissions_RoleId_PermissionId ON RolePermissions(RoleId, PermissionId);
    PRINT 'Created RolePermissions table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Categories')
BEGIN
    CREATE TABLE Categories (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(100) NOT NULL,
        Description NVARCHAR(500) NULL,
        ParentCategoryId INT NULL,
        SortOrder INT NOT NULL DEFAULT 0,
        IsActive BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_Categories_ParentCategory FOREIGN KEY (ParentCategoryId) REFERENCES Categories(Id)
    );
    CREATE UNIQUE INDEX IX_Categories_Name ON Categories(Name);
    PRINT 'Created Categories table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Addresses')
BEGIN
    CREATE TABLE Addresses (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL,
        Label NVARCHAR(50) NULL,
        FullName NVARCHAR(100) NULL,
        Phone NVARCHAR(20) NULL,
        Street NVARCHAR(200) NULL,
        City NVARCHAR(100) NULL,
        State NVARCHAR(100) NULL,
        PostalCode NVARCHAR(20) NULL,
        Country NVARCHAR(100) NOT NULL DEFAULT N'Vietnam',
        IsDefault BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_Addresses_User FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE
    );
    PRINT 'Created Addresses table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'EmailLabels')
BEGIN
    CREATE TABLE EmailLabels (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        EmailId INT NOT NULL,
        Label NVARCHAR(50) NOT NULL,
        CONSTRAINT FK_EmailLabels_Email FOREIGN KEY (EmailId) REFERENCES Emails(Id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX IX_EmailLabels_EmailId_Label ON EmailLabels(EmailId, Label);
    PRINT 'Created EmailLabels table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'InvoiceItems')
BEGIN
    CREATE TABLE InvoiceItems (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        InvoiceId INT NOT NULL,
        ProductId INT NULL,
        Description NVARCHAR(500) NOT NULL DEFAULT '',
        Quantity INT NOT NULL DEFAULT 1,
        UnitPrice DECIMAL(18,2) NOT NULL DEFAULT 0,
        CONSTRAINT FK_InvoiceItems_Invoice FOREIGN KEY (InvoiceId) REFERENCES Invoices(Id) ON DELETE CASCADE,
        CONSTRAINT FK_InvoiceItems_Product FOREIGN KEY (ProductId) REFERENCES Products(Id)
    );
    PRINT 'Created InvoiceItems table';
END
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'KanbanTaskAssignees')
BEGIN
    CREATE TABLE KanbanTaskAssignees (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        KanbanTaskId INT NOT NULL,
        UserId INT NOT NULL,
        AssignedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_KanbanTaskAssignees_Task FOREIGN KEY (KanbanTaskId) REFERENCES KanbanTasks(Id) ON DELETE CASCADE,
        CONSTRAINT FK_KanbanTaskAssignees_User FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX IX_KanbanTaskAssignees_TaskId_UserId ON KanbanTaskAssignees(KanbanTaskId, UserId);
    PRINT 'Created KanbanTaskAssignees table';
END
GO

-- 2. ALTER Products TABLE
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CategoryId')
    ALTER TABLE Products ADD CategoryId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'IsDeleted')
    ALTER TABLE Products ADD IsDeleted BIT NOT NULL DEFAULT 0;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CreatedBy')
    ALTER TABLE Products ADD CreatedBy INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'UpdatedAt')
    ALTER TABLE Products ADD UpdatedAt DATETIME2 NULL;
GO

-- Rename CreatedDate -> CreatedAt
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CreatedDate')
BEGIN
    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CreatedAt')
    BEGIN
        EXEC sp_rename 'Products.CreatedDate', 'CreatedAt', 'COLUMN';
        PRINT 'Renamed Products.CreatedDate -> CreatedAt';
    END
END
GO


-- Fix SKU column type: int -> nvarchar(50)
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'SKU' AND DATA_TYPE = 'int')
BEGIN
    ALTER TABLE Products ALTER COLUMN SKU NVARCHAR(50) NOT NULL;
    PRINT 'Fixed Products.SKU type: int -> nvarchar(50)';
END
GO

-- Migrate Category string data into Categories table
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'Category')
BEGIN
    INSERT INTO Categories (Name, CreatedAt)
    SELECT DISTINCT Category, GETUTCDATE()
    FROM Products
    WHERE Category IS NOT NULL AND Category != ''
    AND Category NOT IN (SELECT Name FROM Categories);
    PRINT 'Migrated category strings to Categories table';
END
GO

-- Update CategoryId from Category string
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'Category')
    AND EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CategoryId')
BEGIN
    UPDATE p SET p.CategoryId = c.Id
    FROM Products p
    INNER JOIN Categories c ON p.Category = c.Name
    WHERE p.CategoryId IS NULL;
    PRINT 'Set Products.CategoryId from Category strings';
END
GO

-- Add FK for Products.CategoryId
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Products_Category')
    AND EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CategoryId')
BEGIN
    ALTER TABLE Products ADD CONSTRAINT FK_Products_Category
        FOREIGN KEY (CategoryId) REFERENCES Categories(Id) ON DELETE SET NULL;
    PRINT 'Added FK_Products_Category';
END
GO

IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Products_CreatedBy')
    AND EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CreatedBy')
BEGIN
    ALTER TABLE Products ADD CONSTRAINT FK_Products_CreatedBy
        FOREIGN KEY (CreatedBy) REFERENCES Users(Id);
    PRINT 'Added FK_Products_CreatedBy';
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Products_Code' AND object_id = OBJECT_ID('Products'))
BEGIN
    CREATE UNIQUE INDEX IX_Products_Code ON Products(Code);
    PRINT 'Added IX_Products_Code';
END
GO

-- 3. ALTER Orders TABLE
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'CustomerId')
    ALTER TABLE Orders ADD CustomerId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'ShippingAddressId')
    ALTER TABLE Orders ADD ShippingAddressId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'Notes')
    ALTER TABLE Orders ADD Notes NVARCHAR(MAX) NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'IsDeleted')
    ALTER TABLE Orders ADD IsDeleted BIT NOT NULL DEFAULT 0;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'CreatedBy')
    ALTER TABLE Orders ADD CreatedBy INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'CreatedAt')
    ALTER TABLE Orders ADD CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE();
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'UpdatedAt')
    ALTER TABLE Orders ADD UpdatedAt DATETIME2 NULL;
GO

-- Set CustomerId for existing orders
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'CustomerName')
BEGIN
    UPDATE o SET o.CustomerId = u.Id
    FROM Orders o
    INNER JOIN Users u ON u.Username = o.CustomerName OR u.FullName = o.CustomerName
    WHERE o.CustomerId IS NULL;
END
GO

-- For remaining NULL CustomerId, assign to first user
UPDATE Orders SET CustomerId = (SELECT TOP 1 Id FROM Users WHERE IsActive = 1)
WHERE CustomerId IS NULL;
GO

-- Make CustomerId NOT NULL
ALTER TABLE Orders ALTER COLUMN CustomerId INT NOT NULL;
GO

-- 4. ALTER Invoices TABLE
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'InvoiceNumber')
    ALTER TABLE Invoices ADD InvoiceNumber NVARCHAR(20) NOT NULL DEFAULT '';
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'CustomerId')
    ALTER TABLE Invoices ADD CustomerId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'OrderId')
    ALTER TABLE Invoices ADD OrderId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'CreatedByUserId')
    ALTER TABLE Invoices ADD CreatedByUserId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'PaidAmount')
    ALTER TABLE Invoices ADD PaidAmount DECIMAL(18,2) NOT NULL DEFAULT 0;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'DueDate')
    ALTER TABLE Invoices ADD DueDate DATETIME2 NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'Notes')
    ALTER TABLE Invoices ADD Notes NVARCHAR(MAX) NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'IsDeleted')
    ALTER TABLE Invoices ADD IsDeleted BIT NOT NULL DEFAULT 0;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'UpdatedAt')
    ALTER TABLE Invoices ADD UpdatedAt DATETIME2 NULL;
GO

-- Generate invoice numbers for existing rows
UPDATE Invoices SET InvoiceNumber = CONCAT('INV-', FORMAT(Id, '0000'))
WHERE InvoiceNumber = '' OR InvoiceNumber IS NULL;
GO

-- Set CustomerId from Client string
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices' AND COLUMN_NAME = 'Client')
BEGIN
    UPDATE i SET i.CustomerId = u.Id
    FROM Invoices i
    INNER JOIN Users u ON u.FullName = i.Client OR u.Username = i.Client
    WHERE i.CustomerId IS NULL;
END
GO

-- For remaining NULLs
UPDATE Invoices SET CustomerId = (SELECT TOP 1 Id FROM Users WHERE IsActive = 1)
WHERE CustomerId IS NULL;
GO

UPDATE Invoices SET CreatedByUserId = (SELECT TOP 1 Id FROM Users WHERE IsActive = 1)
WHERE CreatedByUserId IS NULL;
GO

-- Make NOT NULL
ALTER TABLE Invoices ALTER COLUMN CustomerId INT NOT NULL;
GO

ALTER TABLE Invoices ALTER COLUMN CreatedByUserId INT NOT NULL;
GO

-- Unique index on InvoiceNumber
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Invoices_InvoiceNumber' AND object_id = OBJECT_ID('Invoices'))
BEGIN
    CREATE UNIQUE INDEX IX_Invoices_InvoiceNumber ON Invoices(InvoiceNumber);
    PRINT 'Added IX_Invoices_InvoiceNumber';
END
GO

-- 5. ALTER Emails TABLE
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Emails' AND COLUMN_NAME = 'UserId')
    ALTER TABLE Emails ADD UserId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Emails' AND COLUMN_NAME = 'IsDeleted')
    ALTER TABLE Emails ADD IsDeleted BIT NOT NULL DEFAULT 0;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Emails' AND COLUMN_NAME = 'UpdatedAt')
    ALTER TABLE Emails ADD UpdatedAt DATETIME2 NULL;
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Emails_UserId' AND object_id = OBJECT_ID('Emails'))
BEGIN
    CREATE INDEX IX_Emails_UserId ON Emails(UserId);
    PRINT 'Added IX_Emails_UserId';
END
GO

IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Emails_Users_UserId')
BEGIN
    ALTER TABLE Emails ADD CONSTRAINT FK_Emails_Users_UserId
        FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE SET NULL;
    PRINT 'Added FK_Emails_Users_UserId';
END
GO

-- 6. ALTER KanbanTasks TABLE
-- ============================================================

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'KanbanTasks' AND COLUMN_NAME = 'CreatedByUserId')
    ALTER TABLE KanbanTasks ADD CreatedByUserId INT NULL;
GO

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'KanbanTasks' AND COLUMN_NAME = 'UpdatedAt')
    ALTER TABLE KanbanTasks ADD UpdatedAt DATETIME2 NULL;
GO

-- 7. SEED Products DATA
-- ============================================================

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'SF-001')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('SF-001', N'Nordic Velvet Sofa', N'3-seater velvet sofa with solid oak legs, Scandinavian design', 'Sofa', '/images/products/img1.png', 1299.99, 45, 10001, 892, 'Publish', 'Velvet & Oak', '220x90x85 cm', 'Emerald Green', 4.8, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'TB-002')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('TB-002', N'Marble Dining Table', N'Italian Carrara marble top dining table, seats 6', 'Table', '/images/products/img2.png', 1849.50, 18, 10002, 354, 'Publish', 'Marble & Steel', '180x90x75 cm', 'White/Gold', 4.9, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'BD-003')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('BD-003', N'King Platform Bed Frame', N'Upholstered king bed with wingback headboard', 'Bed', '/images/products/img3.png', 1599.00, 22, 10003, 423, 'Scheduled', 'Linen & Pine', '200x180x120 cm', 'Light Gray', 4.7, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'CH-004')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('CH-004', N'Eames Lounge Chair', N'Replica mid-century lounge chair with ottoman', 'Chair', '/images/products/img4.png', 899.99, 35, 10004, 1205, 'Publish', 'Leather & Walnut', '84x85x89 cm', 'Black/Walnut', 4.8, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'TB-005')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('TB-005', N'Glass Coffee Table', N'Tempered glass coffee table with brushed gold frame', 'Table', '/images/products/img5.png', 449.00, 58, 10005, 867, 'Publish', 'Glass & Steel', '120x60x45 cm', 'Clear/Gold', 4.5, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'SH-006')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('SH-006', N'Modular Bookshelf', N'5-tier industrial bookshelf with metal frame', 'Shelf', '/images/products/img6.png', 329.99, 67, 10006, 1034, 'Publish', 'Wood & Iron', '80x30x180 cm', 'Rustic Brown', 4.3, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'SF-007')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('SF-007', N'L-Shape Sectional Sofa', N'Corner sectional sofa with chaise lounge, reversible', 'Sofa', '/images/products/img7.png', 1749.00, 14, 10007, 512, 'Scheduled', 'Fabric & Foam', '280x170x85 cm', 'Charcoal Gray', 4.6, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'CB-008')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('CB-008', N'Kitchen Island Cart', N'Rolling kitchen island with granite top and wine rack', 'Cabinet', '/images/products/img8.png', 799.50, 19, 10008, 267, 'Publish', 'Wood & Granite', '120x60x90 cm', 'White/Gray', 4.7, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'DK-009')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('DK-009', N'Standing Desk Electric', N'Height-adjustable standing desk with memory presets', 'Desk', '/images/products/img9.png', 679.99, 41, 10009, 789, 'Publish', 'Bamboo & Steel', '160x80x65-130 cm', 'Natural/Black', 4.9, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'CB-010')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('CB-010', N'Wardrobe Closet System', N'Walk-in wardrobe with mirror doors and LED lighting', 'Cabinet', '/images/products/img10.png', 2199.00, 8, 10010, 156, 'Publish', 'MDF & Mirror', '250x60x220 cm', 'Matte White', 4.6, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'CH-011')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('CH-011', N'Rattan Accent Chair', N'Hand-woven natural rattan chair with cushion', 'Chair', '/images/products/img11.png', 349.00, 52, 10011, 934, 'Publish', 'Natural Rattan', '70x75x80 cm', 'Natural/Cream', 4.4, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'BD-012')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('BD-012', N'Nightstand with Drawer', N'Modern nightstand with wireless charger and USB ports', 'Bed', '/images/products/img12.png', 269.50, 73, 10012, 1445, 'Publish', 'Oak & Tech', '50x40x55 cm', 'Natural Oak', 4.5, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'TB-014')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('TB-014', N'Console Table Entryway', N'Slim console table with 2 drawers, hall or entryway', 'Table', '/images/products/img13.png', 399.00, 44, 10014, 623, 'Inactive', 'Solid Mango', '120x35x80 cm', 'Espresso', 4.4, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'SF-015')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('SF-015', N'Chesterfield Sofa', N'Classic button-tufted Chesterfield in genuine leather', 'Sofa', '/images/products/img14.png', 2399.00, 11, 10015, 198, 'Publish', 'Top-grain Leather', '230x90x80 cm', 'Cognac Brown', 4.9, GETDATE());
GO

IF NOT EXISTS (SELECT 1 FROM Products WHERE Code = 'CH-016')
    INSERT INTO [Products] ([Code], [Name], [Description], [Category], [Image], [Price], [Stock], [SKU], [Qty], [Status], [Material], [Dimensions], [Color], [Rating], [CreatedDate])
    VALUES ('CH-016', N'Dining Chair Set (4)', N'Set of 4 modern dining chairs with cushioned seat', 'Chair', '/images/products/img15.png', 549.99, 37, 10016, 778, 'Publish', 'PU Leather & Metal', '45x52x82 cm', 'Tan/Black', 4.6, GETDATE());
GO


-- ============================================================
-- SEED: Roles & Users for Roles page
-- Run this on database [Frest]
-- ============================================================
USE [Frest];
GO

-- 1. Seed Roles
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = N'Administrator')
    INSERT INTO Roles (Name, Description, CreatedAt) VALUES (N'Administrator', N'Full system access', GETUTCDATE());
GO
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = N'Manager')
    INSERT INTO Roles (Name, Description, CreatedAt) VALUES (N'Manager', N'Manage teams and projects', GETUTCDATE());
GO
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = N'Users')
    INSERT INTO Roles (Name, Description, CreatedAt) VALUES (N'Users', N'Standard user access', GETUTCDATE());
GO
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = N'Support')
    INSERT INTO Roles (Name, Description, CreatedAt) VALUES (N'Support', N'Customer support access', GETUTCDATE());
GO
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = N'Restricted User')
    INSERT INTO Roles (Name, Description, CreatedAt) VALUES (N'Restricted User', N'Limited access', GETUTCDATE());
GO

PRINT '✅ Roles seeded successfully!';
GO

-- 2. Seed Users (30 Vietnamese users)
-- ============================================================
DECLARE @adminRoleId INT = (SELECT Id FROM Roles WHERE Name = N'Administrator');
DECLARE @managerRoleId INT = (SELECT Id FROM Roles WHERE Name = N'Manager');
DECLARE @usersRoleId INT = (SELECT Id FROM Roles WHERE Name = N'Users');
DECLARE @supportRoleId INT = (SELECT Id FROM Roles WHERE Name = N'Support');
DECLARE @restrictedRoleId INT = (SELECT Id FROM Roles WHERE Name = N'Restricted User');

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'nguyenvanan')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('nguyenvanan', N'Nguyễn Văn An', 'nguyenvanan@gmail.com', '1234', @adminRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'tranthibinh')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('tranthibinh', N'Trần Thị Bình', 'tranthibinh@gmail.com', '1234', @managerRoleId, 'Startup', 'Manual', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'levancuong')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('levancuong', N'Lê Văn Cường', 'levancuong@gmail.com', '1234', @usersRoleId, 'Basic', 'Auto Debit', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'phamthidung')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('phamthidung', N'Phạm Thị Dung', 'phamthidung@gmail.com', '1234', @supportRoleId, 'Company', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'hoangvanem')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('hoangvanem', N'Hoàng Văn Em', 'hoangvanem@gmail.com', '1234', @restrictedRoleId, 'Basic', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'vuthigiang')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('vuthigiang', N'Vũ Thị Giang', 'vuthigiang@gmail.com', '1234', @usersRoleId, 'Team', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'dangvanhai')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('dangvanhai', N'Đặng Văn Hải', 'dangvanhai@gmail.com', '1234', @managerRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'buithihoa')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('buithihoa', N'Bùi Thị Hoa', 'buithihoa@gmail.com', '1234', @supportRoleId, 'Startup', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'dovaninh')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('dovaninh', N'Đỗ Văn Inh', 'dovaninh@gmail.com', '1234', @usersRoleId, 'Basic', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'hothikim')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('hothikim', N'Hồ Thị Kim', 'hothikim@gmail.com', '1234', @adminRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'ngothilan')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('ngothilan', N'Ngô Thị Lan', 'ngothilan@gmail.com', '1234', @usersRoleId, 'Team', 'Manual', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'truongvanminh')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('truongvanminh', N'Trương Văn Minh', 'truongvanminh@gmail.com', '1234', @managerRoleId, 'Company', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'lythingoc')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('lythingoc', N'Lý Thị Ngọc', 'lythingoc@gmail.com', '1234', @supportRoleId, 'Basic', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'havanphu')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('havanphu', N'Hà Văn Phú', 'havanphu@gmail.com', '1234', @adminRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'maithiquyen')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('maithiquyen', N'Mai Thị Quyên', 'maithiquyen@gmail.com', '1234', @restrictedRoleId, 'Basic', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'dinhvanson')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('dinhvanson', N'Đinh Văn Sơn', 'dinhvanson@gmail.com', '1234', @usersRoleId, 'Startup', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'luongthitam')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('luongthitam', N'Lương Thị Tâm', 'luongthitam@gmail.com', '1234', @managerRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'vovanut')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('vovanut', N'Võ Văn Út', 'vovanut@gmail.com', '1234', @supportRoleId, 'Team', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'duongthivan')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('duongthivan', N'Dương Thị Vân', 'duongthivan@gmail.com', '1234', @usersRoleId, 'Company', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'tavanxuan')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('tavanxuan', N'Tạ Văn Xuân', 'tavanxuan@gmail.com', '1234', @adminRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'caothiyen')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('caothiyen', N'Cao Thị Yến', 'caothiyen@gmail.com', '1234', @restrictedRoleId, 'Basic', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'trinhvanbao')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('trinhvanbao', N'Trịnh Văn Bảo', 'trinhvanbao@gmail.com', '1234', @managerRoleId, 'Startup', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'nghiemthicuc')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('nghiemthicuc', N'Nghiêm Thị Cúc', 'nghiemthicuc@gmail.com', '1234', @usersRoleId, 'Team', 'Manual', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'lamvanduc')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('lamvanduc', N'Lâm Văn Đức', 'lamvanduc@gmail.com', '1234', @supportRoleId, 'Company', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'kieuthihue')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('kieuthihue', N'Kiều Thị Huệ', 'kieuthihue@gmail.com', '1234', @adminRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'tovankhoa')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('tovankhoa', N'Tô Văn Khoa', 'tovankhoa@gmail.com', '1234', @usersRoleId, 'Basic', 'Auto Debit', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'chuthiloan')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('chuthiloan', N'Chu Thị Loan', 'chuthiloan@gmail.com', '1234', @managerRoleId, 'Enterprise', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'sonvannam')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('sonvannam', N'Sơn Văn Nam', 'sonvannam@gmail.com', '1234', @restrictedRoleId, 'Basic', 'Manual', 'Inactive', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'quachthioanh')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('quachthioanh', N'Quách Thị Oanh', 'quachthioanh@gmail.com', '1234', @supportRoleId, 'Startup', 'Auto Debit', 'Active', 1, 0, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'giapvanphong')
    INSERT INTO Users (Username, FullName, Email, PasswordHash, RoleId, [Plan], Billing, [Status], IsActive, IsDeleted, CreatedAt)
    VALUES ('giapvanphong', N'Giáp Văn Phong', 'giapvanphong@gmail.com', '1234', @usersRoleId, 'Team', 'Manual', 'Active', 1, 0, GETUTCDATE());
GO

PRINT '✅ Users seeded successfully (30 users)!';
GO

-- Verify Users
SELECT 'Roles:' AS [Table], COUNT(*) AS [Count] FROM Roles
UNION ALL
SELECT 'Users:', COUNT(*) FROM Users;
GO

-- 3. Seed Permissions
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Permissions WHERE Name = N'Management')
BEGIN
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Management', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Manage Billing & Roles', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Add & Remove Users', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Project Planning', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Manage Email Sequences', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Client Communication', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Only View', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Financial Management', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Manage Others'' Tasks', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Reporting', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'API Control', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Database Management', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Repository Management', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'Payroll', GETUTCDATE());
    INSERT INTO Permissions (Name, CreatedAt) VALUES (N'User Management', GETUTCDATE());
    PRINT '✅ Permissions seeded successfully!';
END
GO

-- 4. Seed RolePermissions (assign permissions to roles)
-- ============================================================
DECLARE @aId INT = (SELECT Id FROM Roles WHERE Name = N'Administrator');
DECLARE @mId INT = (SELECT Id FROM Roles WHERE Name = N'Manager');
DECLARE @uId INT = (SELECT Id FROM Roles WHERE Name = N'Users');
DECLARE @sId INT = (SELECT Id FROM Roles WHERE Name = N'Support');
DECLARE @rId INT = (SELECT Id FROM Roles WHERE Name = N'Restricted User');

-- Helper: insert if not exists
IF NOT EXISTS (SELECT 1 FROM RolePermissions WHERE RoleId = @aId AND PermissionId = (SELECT Id FROM Permissions WHERE Name = N'Management'))
BEGIN
    -- Management -> Admin
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Management'), GETUTCDATE());
    -- Manage Billing & Roles -> Admin
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Manage Billing & Roles'), GETUTCDATE());
    -- Add & Remove Users -> Admin, Manager
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Add & Remove Users'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Add & Remove Users'), GETUTCDATE());
    -- Project Planning -> Admin, Users, Support
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Project Planning'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@uId, (SELECT Id FROM Permissions WHERE Name = N'Project Planning'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@sId, (SELECT Id FROM Permissions WHERE Name = N'Project Planning'), GETUTCDATE());
    -- Manage Email Sequences -> Admin, Users, Support
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Manage Email Sequences'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@uId, (SELECT Id FROM Permissions WHERE Name = N'Manage Email Sequences'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@sId, (SELECT Id FROM Permissions WHERE Name = N'Manage Email Sequences'), GETUTCDATE());
    -- Client Communication -> Admin, Manager
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Client Communication'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Client Communication'), GETUTCDATE());
    -- Only View -> Admin, Restricted User
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Only View'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@rId, (SELECT Id FROM Permissions WHERE Name = N'Only View'), GETUTCDATE());
    -- Financial Management -> Admin, Manager
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Financial Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Financial Management'), GETUTCDATE());
    -- Manage Others' Tasks -> Admin, Support
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Manage Others'' Tasks'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@sId, (SELECT Id FROM Permissions WHERE Name = N'Manage Others'' Tasks'), GETUTCDATE());
    -- Reporting -> Admin, Manager, Users
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Reporting'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Reporting'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@uId, (SELECT Id FROM Permissions WHERE Name = N'Reporting'), GETUTCDATE());
    -- API Control -> Admin
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'API Control'), GETUTCDATE());
    -- Database Management -> Admin, Manager
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Database Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Database Management'), GETUTCDATE());
    -- Repository Management -> Admin, Manager, Users
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Repository Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Repository Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@uId, (SELECT Id FROM Permissions WHERE Name = N'Repository Management'), GETUTCDATE());
    -- Payroll -> Admin, Manager
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'Payroll'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'Payroll'), GETUTCDATE());
    -- User Management -> Admin, Manager, Support
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@aId, (SELECT Id FROM Permissions WHERE Name = N'User Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@mId, (SELECT Id FROM Permissions WHERE Name = N'User Management'), GETUTCDATE());
    INSERT INTO RolePermissions (RoleId, PermissionId, CreatedAt) VALUES (@sId, (SELECT Id FROM Permissions WHERE Name = N'User Management'), GETUTCDATE());

    PRINT '✅ RolePermissions seeded successfully!';
END
GO

-- Verify all
SELECT 'Roles:' AS [Table], COUNT(*) AS [Count] FROM Roles
UNION ALL
SELECT 'Users:', COUNT(*) FROM Users
UNION ALL
SELECT 'Permissions:', COUNT(*) FROM Permissions
UNION ALL
SELECT 'RolePermissions:', COUNT(*) FROM RolePermissions;
GO

PRINT '============================================================';
PRINT 'Schema migration completed successfully!';
PRINT '============================================================';
GO

