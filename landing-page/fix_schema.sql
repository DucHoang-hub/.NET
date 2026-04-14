-- ============================================================
-- FIX SCHEMA: Sync DB with EF Core Models
-- ============================================================

-- 1. CREATE MISSING TABLES
-- ============================================================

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
    AND NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Products' AND COLUMN_NAME = 'CreatedAt')
BEGIN
    EXEC sp_rename 'Products.CreatedDate', 'CreatedAt', 'COLUMN';
    PRINT 'Renamed Products.CreatedDate -> CreatedAt';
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

PRINT '============================================================';
PRINT 'Schema migration completed successfully!';
PRINT '============================================================';
GO
