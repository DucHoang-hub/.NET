using FrestLandingPage.Models;
using Microsoft.EntityFrameworkCore;

namespace FrestLandingPage.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            // Ensure database is created with latest schema
            await context.Database.EnsureCreatedAsync();

            // Seed core data if database is empty
            if (!await context.Products.AnyAsync())
            {
                await SeedRolesAndPermissions(context);
                await SeedProducts(context);
                await SeedEmails(context);
                await SeedInvoices(context);
                await SeedFeatures(context);
                await SeedTestimonials(context);
                await SeedTeamMembers(context);
                await SeedPricingPlans(context);
                await SeedFAQs(context);
                await SeedStats(context);
                await SeedComparisonFeatures(context);
            }

            // Seed Kanban if empty (may be newly added table)
            if (!await context.KanbanColumns.AnyAsync())
            {
                await SeedKanbanBoard(context);
            }

            // Seed Calendar if empty (may be newly added table)
            if (!await context.CalendarEvents.AnyAsync())
            {
                await SeedCalendarEvents(context);
            }

            await context.SaveChangesAsync();
        }

        private static async Task SeedRolesAndPermissions(ApplicationDbContext context)
        {
            var adminRole = new Role { Name = "Admin", Description = "Full system access" };
            var userRole = new Role { Name = "User", Description = "Standard user access" };
            var managerRole = new Role { Name = "Manager", Description = "Management access" };

            context.Roles.AddRange(adminRole, userRole, managerRole);
            await context.SaveChangesAsync();

            var permissions = new List<Permission>
            {
                new Permission { Name = "users.view", Description = "View users", Module = "Users" },
                new Permission { Name = "users.create", Description = "Create users", Module = "Users" },
                new Permission { Name = "users.edit", Description = "Edit users", Module = "Users" },
                new Permission { Name = "users.delete", Description = "Delete users", Module = "Users" },
                new Permission { Name = "products.view", Description = "View products", Module = "eCommerce" },
                new Permission { Name = "products.create", Description = "Create products", Module = "eCommerce" },
                new Permission { Name = "products.edit", Description = "Edit products", Module = "eCommerce" },
                new Permission { Name = "products.delete", Description = "Delete products", Module = "eCommerce" },
                new Permission { Name = "orders.view", Description = "View orders", Module = "eCommerce" },
                new Permission { Name = "orders.manage", Description = "Manage orders", Module = "eCommerce" },
                new Permission { Name = "invoices.view", Description = "View invoices", Module = "Invoice" },
                new Permission { Name = "invoices.create", Description = "Create invoices", Module = "Invoice" },
                new Permission { Name = "invoices.edit", Description = "Edit invoices", Module = "Invoice" },
                new Permission { Name = "invoices.delete", Description = "Delete invoices", Module = "Invoice" },
                new Permission { Name = "emails.view", Description = "View emails", Module = "Email" },
                new Permission { Name = "emails.send", Description = "Send emails", Module = "Email" },
            };

            context.Permissions.AddRange(permissions);
            await context.SaveChangesAsync();

            // Admin gets all permissions
            foreach (var perm in permissions)
            {
                context.RolePermissions.Add(new RolePermission { RoleId = adminRole.Id, PermissionId = perm.Id });
            }

            // User gets view permissions
            var viewPerms = permissions.Where(p => p.Name.Contains("view")).ToList();
            foreach (var perm in viewPerms)
            {
                context.RolePermissions.Add(new RolePermission { RoleId = userRole.Id, PermissionId = perm.Id });
            }

            await context.SaveChangesAsync();

            // Seed a default admin user
            context.Users.Add(new User
            {
                Username = "admin",
                Email = "admin@frest.com",
                PasswordHash = BCryptHash("Admin@123"),
                FullName = "System Administrator",
                Phone = "0123456789",
                IsActive = true,
                RoleId = adminRole.Id
            });

            await context.SaveChangesAsync();
        }

        private static string BCryptHash(string password)
        {
            // Simple hash for seeding - in production use proper BCrypt
            using var sha = System.Security.Cryptography.SHA256.Create();
            var bytes = System.Text.Encoding.UTF8.GetBytes(password + "FrestSalt2024");
            var hash = sha.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }

        private static async Task SeedProducts(ApplicationDbContext context)
        {
            var products = new List<Product>
            {
                new Product { Code = "SF-001", Name = "Nordic Velvet Sofa", Description = "3-seater velvet sofa with solid oak legs, Scandinavian design", Category = "Sofa", Image = "/images/products/img1.png", Price = 1299.99m, Stock = 45, SKU = 10001, Qty = 892, Status = "Publish", Material = "Velvet & Oak", Dimensions = "220x90x85 cm", Color = "Emerald Green", Rating = 4.8, CreatedDate = DateTime.UtcNow.AddDays(-30) },
                new Product { Code = "TB-002", Name = "Marble Dining Table", Description = "Italian Carrara marble top dining table, seats 6", Category = "Table", Image = "/images/products/img2.png", Price = 1849.50m, Stock = 18, SKU = 10002, Qty = 354, Status = "Publish", Material = "Marble & Steel", Dimensions = "180x90x75 cm", Color = "White/Gold", Rating = 4.9, CreatedDate = DateTime.UtcNow.AddDays(-25) },
                new Product { Code = "BD-003", Name = "King Platform Bed Frame", Description = "Upholstered king bed with wingback headboard", Category = "Bed", Image = "/images/products/img3.png", Price = 1599.00m, Stock = 22, SKU = 10003, Qty = 423, Status = "Scheduled", Material = "Linen & Pine", Dimensions = "200x180x120 cm", Color = "Light Gray", Rating = 4.7, CreatedDate = DateTime.UtcNow.AddDays(-20) },
                new Product { Code = "CH-004", Name = "Eames Lounge Chair", Description = "Replica mid-century lounge chair with ottoman", Category = "Chair", Image = "/images/products/img4.png", Price = 899.99m, Stock = 35, SKU = 10004, Qty = 1205, Status = "Publish", Material = "Leather & Walnut", Dimensions = "84x85x89 cm", Color = "Black/Walnut", Rating = 4.8, CreatedDate = DateTime.UtcNow.AddDays(-15) },
                new Product { Code = "TB-005", Name = "Glass Coffee Table", Description = "Tempered glass coffee table with brushed gold frame", Category = "Table", Image = "/images/products/img5.png", Price = 449.00m, Stock = 58, SKU = 10005, Qty = 867, Status = "Publish", Material = "Glass & Steel", Dimensions = "120x60x45 cm", Color = "Clear/Gold", Rating = 4.5, CreatedDate = DateTime.UtcNow.AddDays(-12) },
                new Product { Code = "SH-006", Name = "Modular Bookshelf", Description = "5-tier industrial bookshelf with metal frame", Category = "Shelf", Image = "/images/products/img6.png", Price = 329.99m, Stock = 67, SKU = 10006, Qty = 1034, Status = "Publish", Material = "Wood & Iron", Dimensions = "80x30x180 cm", Color = "Rustic Brown", Rating = 4.3, CreatedDate = DateTime.UtcNow.AddDays(-10) },
                new Product { Code = "SF-007", Name = "L-Shape Sectional Sofa", Description = "Corner sectional sofa with chaise lounge, reversible", Category = "Sofa", Image = "/images/products/img7.png", Price = 1749.00m, Stock = 14, SKU = 10007, Qty = 512, Status = "Scheduled", Material = "Fabric & Foam", Dimensions = "280x170x85 cm", Color = "Charcoal Gray", Rating = 4.6, CreatedDate = DateTime.UtcNow.AddDays(-8) },
                new Product { Code = "CB-008", Name = "Kitchen Island Cart", Description = "Rolling kitchen island with granite top and wine rack", Category = "Cabinet", Image = "/images/products/img8.png", Price = 799.50m, Stock = 19, SKU = 10008, Qty = 267, Status = "Publish", Material = "Wood & Granite", Dimensions = "120x60x90 cm", Color = "White/Gray", Rating = 4.7, CreatedDate = DateTime.UtcNow.AddDays(-7) },
                new Product { Code = "DK-009", Name = "Standing Desk Electric", Description = "Height-adjustable standing desk with memory presets", Category = "Desk", Image = "/images/products/img9.png", Price = 679.99m, Stock = 41, SKU = 10009, Qty = 789, Status = "Publish", Material = "Bamboo & Steel", Dimensions = "160x80x65-130 cm", Color = "Natural/Black", Rating = 4.9, CreatedDate = DateTime.UtcNow.AddDays(-5) },
                new Product { Code = "CB-010", Name = "Wardrobe Closet System", Description = "Walk-in wardrobe with mirror doors and LED lighting", Category = "Cabinet", Image = "/images/products/img10.png", Price = 2199.00m, Stock = 8, SKU = 10010, Qty = 156, Status = "Publish", Material = "MDF & Mirror", Dimensions = "250x60x220 cm", Color = "Matte White", Rating = 4.6, CreatedDate = DateTime.UtcNow.AddDays(-3) },
                new Product { Code = "CH-011", Name = "Rattan Accent Chair", Description = "Hand-woven natural rattan chair with cushion", Category = "Chair", Image = "/images/products/img11.png", Price = 349.00m, Stock = 52, SKU = 10011, Qty = 934, Status = "Publish", Material = "Natural Rattan", Dimensions = "70x75x80 cm", Color = "Natural/Cream", Rating = 4.4, CreatedDate = DateTime.UtcNow.AddDays(-2) },
                new Product { Code = "BD-012", Name = "Nightstand with Drawer", Description = "Modern nightstand with wireless charger and USB ports", Category = "Bed", Image = "/images/products/img12.png", Price = 269.50m, Stock = 73, SKU = 10012, Qty = 1445, Status = "Publish", Material = "Oak & Tech", Dimensions = "50x40x55 cm", Color = "Natural Oak", Rating = 4.5, CreatedDate = DateTime.UtcNow.AddDays(-1) },
                new Product { Code = "TB-014", Name = "Console Table Entryway", Description = "Slim console table with 2 drawers, hall or entryway", Category = "Table", Image = "/images/products/img13.png", Price = 399.00m, Stock = 44, SKU = 10014, Qty = 623, Status = "Inactive", Material = "Solid Mango", Dimensions = "120x35x80 cm", Color = "Espresso", Rating = 4.4, CreatedDate = DateTime.UtcNow },
                new Product { Code = "SF-015", Name = "Chesterfield Sofa", Description = "Classic button-tufted Chesterfield in genuine leather", Category = "Sofa", Image = "/images/products/img14.png", Price = 2399.00m, Stock = 11, SKU = 10015, Qty = 198, Status = "Publish", Material = "Top-grain Leather", Dimensions = "230x90x80 cm", Color = "Cognac Brown", Rating = 4.9, CreatedDate = DateTime.UtcNow },
                new Product { Code = "CH-016", Name = "Dining Chair Set (4)", Description = "Set of 4 modern dining chairs with cushioned seat", Category = "Chair", Image = "/images/products/img15.png", Price = 549.99m, Stock = 37, SKU = 10016, Qty = 778, Status = "Publish", Material = "PU Leather & Metal", Dimensions = "45x52x82 cm", Color = "Tan/Black", Rating = 4.6, CreatedDate = DateTime.UtcNow.AddDays(-18) },
                new Product { Code = "DC-017", Name = "Outdoor Patio Set", Description = "4-piece weather-resistant patio conversation set", Category = "Decor", Image = "/images/products/img16.png", Price = 1299.00m, Stock = 16, SKU = 10017, Qty = 234, Status = "Scheduled", Material = "Aluminum & Olefin", Dimensions = "250x200x75 cm", Color = "Gray/Teal", Rating = 4.7, CreatedDate = DateTime.UtcNow.AddDays(-22) },
                new Product { Code = "SH-018", Name = "Floating Wall Shelves", Description = "Set of 3 floating shelves in different sizes", Category = "Shelf", Image = "/images/products/img17.png", Price = 129.99m, Stock = 92, SKU = 10018, Qty = 2134, Status = "Publish", Material = "Solid Pine", Dimensions = "60/80/100x20x3 cm", Color = "Walnut", Rating = 4.2, CreatedDate = DateTime.UtcNow.AddDays(-14) },
                new Product { Code = "CB-019", Name = "TV Media Console", Description = "Floating TV console with cable management system", Category = "Cabinet", Image = "/images/products/img18.png", Price = 529.00m, Stock = 31, SKU = 10019, Qty = 489, Status = "Publish", Material = "Engineered Wood", Dimensions = "180x40x45 cm", Color = "Dark Walnut", Rating = 4.8, CreatedDate = DateTime.UtcNow.AddDays(-9) },
                new Product { Code = "DK-020", Name = "Kids Study Desk", Description = "Height-adjustable kids desk with tilting top and drawer", Category = "Desk", Image = "/images/products/img19.png", Price = 299.99m, Stock = 48, SKU = 10020, Qty = 901, Status = "Publish", Material = "MDF & Steel", Dimensions = "100x60x55-75 cm", Color = "Blue/White", Rating = 4.5, CreatedDate = DateTime.UtcNow.AddDays(-6) },
                new Product { Code = "DK-021", Name = "L-Shaped Office Desk", Description = "Spacious L-shaped desk with monitor stand and cable tray", Category = "Desk", Image = "/images/products/img20.png", Price = 579.00m, Stock = 27, SKU = 10021, Qty = 534, Status = "Inactive", Material = "Engineered Wood", Dimensions = "160x120x75 cm", Color = "Black/Oak", Rating = 4.6, CreatedDate = DateTime.UtcNow.AddDays(-11) },
                new Product { Code = "BD-022", Name = "Vanity Makeup Table", Description = "Hollywood vanity with LED mirror and velvet stool", Category = "Bed", Image = "/images/products/img21.png", Price = 479.99m, Stock = 33, SKU = 10022, Qty = 445, Status = "Publish", Material = "MDF & Glass", Dimensions = "100x45x140 cm", Color = "Rose Gold/White", Rating = 4.7, CreatedDate = DateTime.UtcNow.AddDays(-16) },
                new Product { Code = "SF-023", Name = "Futon Sofa Bed", Description = "Convertible futon with storage compartment", Category = "Sofa", Image = "/images/products/img1.png", Price = 649.99m, Stock = 39, SKU = 10023, Qty = 678, Status = "Publish", Material = "Linen & Foam", Dimensions = "200x90x85 cm", Color = "Navy Blue", Rating = 4.4, CreatedDate = DateTime.UtcNow.AddDays(-4) },
                new Product { Code = "LT-024", Name = "Pendant Ceiling Light", Description = "Modern geometric pendant lamp, adjustable height", Category = "Lighting", Image = "/images/products/img22.png", Price = 159.00m, Stock = 76, SKU = 10024, Qty = 1890, Status = "Publish", Material = "Metal & Glass", Dimensions = "30x30x120 cm", Color = "Matte Black", Rating = 4.3, CreatedDate = DateTime.UtcNow.AddDays(-13) },
                new Product { Code = "DC-025", Name = "Woven Area Rug 8x10", Description = "Hand-woven jute area rug, eco-friendly natural fiber", Category = "Decor", Image = "/images/products/img23.png", Price = 349.00m, Stock = 42, SKU = 10025, Qty = 723, Status = "Publish", Material = "Natural Jute", Dimensions = "240x300 cm", Color = "Natural Beige", Rating = 4.5, CreatedDate = DateTime.UtcNow.AddDays(-7) },
                new Product { Code = "CB-026", Name = "Bathroom Vanity Unit", Description = "Wall-mounted vanity with ceramic basin and mirror", Category = "Cabinet", Image = "/images/products/img24.png", Price = 689.00m, Stock = 21, SKU = 10026, Qty = 312, Status = "Publish", Material = "Bamboo & Ceramic", Dimensions = "80x45x85 cm", Color = "Natural Bamboo", Rating = 4.6, CreatedDate = DateTime.UtcNow.AddDays(-19) },
                new Product { Code = "CH-027", Name = "Bar Stool Set (2)", Description = "Set of 2 swivel bar stools with footrest, adjustable", Category = "Chair", Image = "/images/products/img25.png", Price = 279.00m, Stock = 62, SKU = 10027, Qty = 987, Status = "Publish", Material = "PU Leather & Chrome", Dimensions = "42x42x60-82 cm", Color = "Cream/Chrome", Rating = 4.4, CreatedDate = DateTime.UtcNow.AddDays(-3) },
                new Product { Code = "TB-029", Name = "Round Dining Table", Description = "Solid walnut round table with pedestal base, seats 4", Category = "Table", Image = "/images/products/img4.png", Price = 999.00m, Stock = 25, SKU = 10029, Qty = 356, Status = "Inactive", Material = "Solid Walnut", Dimensions = "Ø120x75 cm", Color = "Dark Walnut", Rating = 4.8, CreatedDate = DateTime.UtcNow.AddDays(-2) },
            };

            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        }

        private static async Task SeedEmails(ApplicationDbContext context)
        {
            var emails = new List<Email>
            {
                new Email { Sender = "Chandler Bing", SenderEmail = "chandler@email.com", Subject = "Focused impactful open issues from the project of GitHub", Preview = "Hey Katy, Focused impactful open issues from the project of GitHub that need attention...", Body = "<p>Greetings!</p><p>It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout.</p><p>There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form.</p><p class=\"email-signature\">Sincerely yours,<br>Envato Design Team</p>", Time = "08:40 AM", Date = new DateTime(2020, 6, 20, 8, 40, 0), IsUnread = true, IsStarred = false, Labels = "private", Folder = "inbox" },
                new Email { Sender = "Ross Geller", SenderEmail = "ross@email.com", Subject = "Dessert soufflé recipe collection", Preview = "Hey Katy, Dessert soufflé tootsie roll soufflé carrot cake halvah jelly.", Body = "<p>Greetings!</p><p>It is a long established fact that a reader will be distracted by the readable content of a page.</p><p class=\"email-signature\">Sincerely yours,<br>Envato Design Team</p>", Time = "10:12 AM", Date = new DateTime(2020, 6, 20, 10, 12, 0), IsUnread = true, IsStarred = true, Labels = "work,important", Folder = "inbox" },
                new Email { Sender = "Barney Stinson", SenderEmail = "barney@email.com", Subject = "Soufflé apple pie caramels", Preview = "Hey Katy, Soufflé apple pie caramels soufflé tiramisu bear claw.", Body = "<p>Hi there!</p><p>Soufflé apple pie caramels soufflé tiramisu bear claw. Pastry sesame snaps lemon drops candy lollipop brownie.</p><p class=\"email-signature\">Best regards,<br>Barney Stinson</p>", Time = "12:44 AM", Date = new DateTime(2020, 6, 19, 0, 44, 0), IsUnread = false, IsStarred = false, Labels = "company", Folder = "inbox" },
                new Email { Sender = "Pheobe Buffay", SenderEmail = "pheobe@email.com", Subject = "Tart croissant jujubes gummies", Preview = "Hey Katy, Tart croissant jujubes gummies macaroon Icing sweet.", Body = "<p>Hello!</p><p>Tart croissant jujubes gummies macaroon. Icing sweet roll danish powder cupcake caramels.</p><p class=\"email-signature\">Warm regards,<br>Pheobe Buffay</p>", Time = "Yesterday", Date = new DateTime(2020, 6, 18), IsUnread = false, IsStarred = true, Labels = "work", Folder = "inbox" },
                new Email { Sender = "Ted Mosby", SenderEmail = "ted@email.com", Subject = "Pudding cookie chocolate sweet tiramisu", Preview = "Hey Katy, I love Pudding cookie chocolate sweet tiramisu jujubes I love danish.", Body = "<p>Dear Katy,</p><p>I love pudding cookie chocolate sweet tiramisu jujubes. Danish toffee dessert caramels pastry biscuit dragée sweet roll.</p><p class=\"email-signature\">Architecture is awesome,<br>Ted Mosby</p>", Time = "Yesterday", Date = new DateTime(2020, 6, 18), IsUnread = true, IsStarred = false, Labels = "important", Folder = "inbox" },
                new Email { Sender = "Stacy Cooper", SenderEmail = "stacy@email.com", Subject = "Danish cupcake love carrot cake", Preview = "Hey Katy, I love danish. Cupcake I love carrot cake sugar plum I love.", Body = "<p>Hi Katy!</p><p>I love Danish cupcake carrot cake sugar plum. Brownie chocolate cake jelly beans gummies halvah.</p><p class=\"email-signature\">Cheers,<br>Stacy Cooper</p>", Time = "5 May", Date = new DateTime(2020, 5, 5), IsUnread = false, IsStarred = false, Labels = "company", Folder = "inbox" },
                new Email { Sender = "Rachel Green", SenderEmail = "rachel@email.com", Subject = "Chocolate cake pudding chocolate bar", Preview = "Hey Katy, Chocolate cake pudding chocolate bar ice cream bonbon lollipop.", Body = "<p>Hey Katy!</p><p>Chocolate cake pudding chocolate bar ice cream bonbon lollipop. Tiramisu marshmallow dessert dragée gummies wafer jelly.</p><p class=\"email-signature\">XOXO,<br>Rachel Green</p>", Time = "15 May", Date = new DateTime(2020, 5, 15), IsUnread = false, IsStarred = true, Labels = "private", Folder = "inbox" },
                new Email { Sender = "Grace Shelby", SenderEmail = "grace@email.com", Subject = "Icing gummi bears ice cream croissant", Preview = "Hey Katy, Icing gummi bears ice cream croissant dessert wafer.", Body = "<p>Dear Katy,</p><p>Icing gummi bears ice cream croissant dessert wafer. Sugar plum bear claw lemon drops oat cake bonbon.</p><p class=\"email-signature\">Kind regards,<br>Grace Shelby</p>", Time = "20 Apr", Date = new DateTime(2020, 4, 20), IsUnread = false, IsStarred = false, Labels = "work", Folder = "inbox" },
                new Email { Sender = "Jacob Frye", SenderEmail = "jacob@email.com", Subject = "Chocolate cake pudding chocolate bar Sweet", Preview = "Hey Katy, Chocolate cake pudding chocolate bar ice cream Sweet.", Body = "<p>Hello Katy,</p><p>Chocolate cake pudding chocolate bar ice cream. Sweet roll brownie gummies marshmallow tart halvah pudding.</p><p class=\"email-signature\">Stay sharp,<br>Jacob Frye</p>", Time = "25 Mar", Date = new DateTime(2020, 3, 25), IsUnread = false, IsStarred = false, Labels = "", Folder = "inbox" },
                new Email { Sender = "Alistair Crowley", SenderEmail = "alistair@email.com", Subject = "Danish cupcake carrot cake sugar plum", Preview = "Hey Katy, I love danish. Cupcake I love carrot cake sugar plum I love.", Body = "<p>Hi Katy,</p><p>I love Danish cupcake carrot cake sugar plum. Brownie oat cake jelly beans halvah lollipop.</p><p class=\"email-signature\">Best,<br>Alistair Crowley</p>", Time = "25 Feb", Date = new DateTime(2020, 2, 25), IsUnread = false, IsStarred = true, Labels = "work,company", Folder = "inbox" },
                new Email { Sender = "Monica Geller", SenderEmail = "monica@email.com", Subject = "Cooking competition updates", Preview = "Hi! The cooking competition results are in and you won't believe...", Body = "<p>Hi!</p><p>The cooking competition results are in and you won't believe what happened. We got first place in the dessert category!</p><p class=\"email-signature\">Chef Monica</p>", Time = "20 Feb", Date = new DateTime(2020, 2, 20), IsUnread = false, IsStarred = false, Labels = "work", Folder = "sent" },
                new Email { Sender = "Joey Tribbiani", SenderEmail = "joey@email.com", Subject = "How you doin? Pizza night!", Preview = "Hey, How you doin? Let's plan a pizza night this weekend...", Body = "<p>Hey!</p><p>How you doin'? Let's plan a pizza night this weekend. I found this amazing new place.</p><p class=\"email-signature\">Joey doesn't share food!</p>", Time = "15 Feb", Date = new DateTime(2020, 2, 15), IsUnread = false, IsStarred = true, Labels = "private", Folder = "starred" },
                new Email { Sender = "Marketing Team", SenderEmail = "marketing@company.com", Subject = "Weekly marketing report draft", Preview = "Please review the attached marketing report draft for this week...", Body = "<p>Hello,</p><p>Please review the attached marketing report draft for this week. We need your feedback by Friday.</p><p class=\"email-signature\">Marketing Team</p>", Time = "10 Feb", Date = new DateTime(2020, 2, 10), IsUnread = false, IsStarred = false, Labels = "company", Folder = "draft" },
            };

            context.Emails.AddRange(emails);
            await context.SaveChangesAsync();

            // Add attachments
            var email1 = emails[0]; // Chandler
            context.EmailAttachments.AddRange(
                new EmailAttachment { EmailId = email1.Id, FileName = "Project-report.doc", FileSize = "2.5 MB", FileType = "doc" },
                new EmailAttachment { EmailId = email1.Id, FileName = "Screenshot.png", FileSize = "1.2 MB", FileType = "img" }
            );

            var email3 = emails[2]; // Barney
            context.EmailAttachments.Add(new EmailAttachment { EmailId = email3.Id, FileName = "Budget-2024.pdf", FileSize = "3.8 MB", FileType = "pdf" });

            var email7 = emails[6]; // Rachel
            context.EmailAttachments.AddRange(
                new EmailAttachment { EmailId = email7.Id, FileName = "Fashion-catalog.pdf", FileSize = "5.1 MB", FileType = "pdf" },
                new EmailAttachment { EmailId = email7.Id, FileName = "Design-mockup.png", FileSize = "2.3 MB", FileType = "img" }
            );

            var email10 = emails[9]; // Alistair
            context.EmailAttachments.Add(new EmailAttachment { EmailId = email10.Id, FileName = "Report-Q1.doc", FileSize = "1.8 MB", FileType = "doc" });

            var email13 = emails[12]; // Marketing
            context.EmailAttachments.Add(new EmailAttachment { EmailId = email13.Id, FileName = "Marketing-Report.doc", FileSize = "4.2 MB", FileType = "doc" });

            await context.SaveChangesAsync();
        }

        private static async Task SeedInvoices(ApplicationDbContext context)
        {
            var invoices = new List<Invoice>
            {
                new Invoice { Status = "sent", Client = "Jordan Stevenson", Role = "Software Engineer", Avatar = "JS", AvatarBg = "bg-primary", Total = 3428, IssuedDate = new DateTime(2020, 5, 9), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "downloaded", Client = "Stephanie Burns", Role = "UX Designer", Avatar = "SB", AvatarBg = "bg-success", Total = 5219, IssuedDate = new DateTime(2020, 7, 3), Balance = 724, BalanceStatus = "unpaid" },
                new Invoice { Status = "paid", Client = "Tony Herrera", Role = "Project Manager", Avatar = "TH", AvatarBg = "bg-warning", Total = 3719, IssuedDate = new DateTime(2020, 8, 23), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "Kevin Patton", Role = "Data Analyst", Avatar = "KP", AvatarBg = "bg-info", Total = 4749, IssuedDate = new DateTime(2020, 9, 15), Balance = 311, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Mrs. Julie Murphy", Role = "HR Manager", Avatar = "JM", AvatarBg = "bg-danger", Total = 4056, IssuedDate = new DateTime(2020, 10, 18), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Thomas Griffin", Role = "Frontend Dev", Avatar = "TG", AvatarBg = "bg-primary", Total = 2771, IssuedDate = new DateTime(2020, 11, 22), Balance = 985, BalanceStatus = "unpaid" },
                new Invoice { Status = "past-due", Client = "Emily Johnson", Role = "Marketing Lead", Avatar = "EJ", AvatarBg = "bg-success", Total = 1900, IssuedDate = new DateTime(2020, 12, 11), Balance = 1900, BalanceStatus = "unpaid" },
                new Invoice { Status = "paid", Client = "Amanda Brooks", Role = "Account Manager", Avatar = "AB", AvatarBg = "bg-warning", Total = 5200, IssuedDate = new DateTime(2021, 1, 15), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "downloaded", Client = "Carlos Rivera", Role = "DevOps Engineer", Avatar = "CR", AvatarBg = "bg-info", Total = 3150, IssuedDate = new DateTime(2021, 2, 28), Balance = 460, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Lisa Anderson", Role = "QA Tester", Avatar = "LA", AvatarBg = "bg-danger", Total = 6320, IssuedDate = new DateTime(2021, 3, 7), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Daniel Cooper", Role = "Team Lead", Avatar = "DC", AvatarBg = "bg-secondary", Total = 4890, IssuedDate = new DateTime(2021, 4, 14), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "Sarah Mitchell", Role = "Graphic Designer", Avatar = "SM", AvatarBg = "bg-primary", Total = 2340, IssuedDate = new DateTime(2021, 5, 19), Balance = 2340, BalanceStatus = "unpaid" },
                new Invoice { Status = "past-due", Client = "Robert Chen", Role = "CTO", Avatar = "RC", AvatarBg = "bg-success", Total = 8710, IssuedDate = new DateTime(2021, 6, 25), Balance = 8710, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Patricia Kim", Role = "Business Analyst", Avatar = "PK", AvatarBg = "bg-warning", Total = 3670, IssuedDate = new DateTime(2021, 7, 1), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Michael Evans", Role = "Full Stack Dev", Avatar = "ME", AvatarBg = "bg-info", Total = 5420, IssuedDate = new DateTime(2021, 8, 8), Balance = 1200, BalanceStatus = "unpaid" },
                new Invoice { Status = "paid", Client = "Jennifer White", Role = "Product Manager", Avatar = "JW", AvatarBg = "bg-danger", Total = 4100, IssuedDate = new DateTime(2021, 9, 16), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "downloaded", Client = "David Thompson", Role = "iOS Developer", Avatar = "DT", AvatarBg = "bg-primary", Total = 7250, IssuedDate = new DateTime(2021, 10, 22), Balance = 350, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Maria Garcia", Role = "Scrum Master", Avatar = "MG", AvatarBg = "bg-success", Total = 2980, IssuedDate = new DateTime(2021, 11, 30), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "James Wilson", Role = "Backend Dev", Avatar = "JW", AvatarBg = "bg-warning", Total = 6100, IssuedDate = new DateTime(2021, 12, 5), Balance = 6100, BalanceStatus = "unpaid" },
                new Invoice { Status = "paid", Client = "Anna Martinez", Role = "UI Designer", Avatar = "AM", AvatarBg = "bg-info", Total = 3450, IssuedDate = new DateTime(2022, 1, 12), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "past-due", Client = "William Brown", Role = "Cloud Engineer", Avatar = "WB", AvatarBg = "bg-danger", Total = 4890, IssuedDate = new DateTime(2022, 2, 20), Balance = 4890, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Elizabeth Taylor", Role = "Data Scientist", Avatar = "ET", AvatarBg = "bg-primary", Total = 5670, IssuedDate = new DateTime(2022, 3, 28), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Christopher Lee", Role = "Sys Admin", Avatar = "CL", AvatarBg = "bg-success", Total = 3210, IssuedDate = new DateTime(2022, 4, 4), Balance = 800, BalanceStatus = "unpaid" },
                new Invoice { Status = "paid", Client = "Jessica Davis", Role = "Tech Writer", Avatar = "JD", AvatarBg = "bg-warning", Total = 2150, IssuedDate = new DateTime(2022, 5, 11), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "downloaded", Client = "Matthew Harris", Role = "Security Analyst", Avatar = "MH", AvatarBg = "bg-info", Total = 4320, IssuedDate = new DateTime(2022, 6, 18), Balance = 275, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Ashley Clark", Role = "Content Manager", Avatar = "AC", AvatarBg = "bg-danger", Total = 1870, IssuedDate = new DateTime(2022, 7, 25), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Andrew Lewis", Role = "Solutions Architect", Avatar = "AL", AvatarBg = "bg-primary", Total = 9340, IssuedDate = new DateTime(2022, 8, 2), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "Megan Walker", Role = "SEO Specialist", Avatar = "MW", AvatarBg = "bg-success", Total = 2780, IssuedDate = new DateTime(2022, 9, 9), Balance = 2780, BalanceStatus = "unpaid" },
                new Invoice { Status = "past-due", Client = "Ryan Hall", Role = "Network Engineer", Avatar = "RH", AvatarBg = "bg-warning", Total = 6540, IssuedDate = new DateTime(2022, 10, 16), Balance = 6540, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Nicole Allen", Role = "Project Coordinator", Avatar = "NA", AvatarBg = "bg-info", Total = 3890, IssuedDate = new DateTime(2022, 11, 23), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Brandon Young", Role = "ML Engineer", Avatar = "BY", AvatarBg = "bg-danger", Total = 7120, IssuedDate = new DateTime(2022, 12, 30), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Rachel King", Role = "VP Engineering", Avatar = "RK", AvatarBg = "bg-primary", Total = 4560, IssuedDate = new DateTime(2023, 1, 6), Balance = 1500, BalanceStatus = "unpaid" },
                new Invoice { Status = "downloaded", Client = "Justin Wright", Role = "Mobile Developer", Avatar = "JW", AvatarBg = "bg-success", Total = 3340, IssuedDate = new DateTime(2023, 2, 13), Balance = 190, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Samantha Lopez", Role = "Creative Director", Avatar = "SL", AvatarBg = "bg-warning", Total = 8200, IssuedDate = new DateTime(2023, 3, 20), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Tyler Hill", Role = "Database Admin", Avatar = "TH", AvatarBg = "bg-info", Total = 2910, IssuedDate = new DateTime(2023, 4, 27), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "Olivia Scott", Role = "Recruiter", Avatar = "OS", AvatarBg = "bg-danger", Total = 1540, IssuedDate = new DateTime(2023, 5, 4), Balance = 1540, BalanceStatus = "unpaid" },
                new Invoice { Status = "past-due", Client = "Nathan Green", Role = "Compliance Officer", Avatar = "NG", AvatarBg = "bg-primary", Total = 5780, IssuedDate = new DateTime(2023, 6, 11), Balance = 5780, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Diana Adams", Role = "Operations Manager", Avatar = "DA", AvatarBg = "bg-success", Total = 4230, IssuedDate = new DateTime(2023, 7, 18), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Brian Nelson", Role = "Support Lead", Avatar = "BN", AvatarBg = "bg-warning", Total = 3670, IssuedDate = new DateTime(2023, 8, 25), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Lauren Carter", Role = "Legal Advisor", Avatar = "LC", AvatarBg = "bg-info", Total = 6890, IssuedDate = new DateTime(2023, 9, 1), Balance = 2100, BalanceStatus = "unpaid" },
                new Invoice { Status = "downloaded", Client = "Steven Mitchell", Role = "Automation Eng", Avatar = "SM", AvatarBg = "bg-danger", Total = 4120, IssuedDate = new DateTime(2023, 10, 8), Balance = 530, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Kimberly Roberts", Role = "Finance Manager", Avatar = "KR", AvatarBg = "bg-primary", Total = 7560, IssuedDate = new DateTime(2023, 11, 15), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Patrick Turner", Role = "Risk Analyst", Avatar = "PT", AvatarBg = "bg-success", Total = 2450, IssuedDate = new DateTime(2023, 12, 22), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "draft", Client = "Melissa Phillips", Role = "PR Specialist", Avatar = "MP", AvatarBg = "bg-warning", Total = 3980, IssuedDate = new DateTime(2024, 1, 29), Balance = 3980, BalanceStatus = "unpaid" },
                new Invoice { Status = "past-due", Client = "Derek Campbell", Role = "IT Manager", Avatar = "DC", AvatarBg = "bg-info", Total = 5230, IssuedDate = new DateTime(2024, 2, 5), Balance = 5230, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Christine Parker", Role = "Account Executive", Avatar = "CP", AvatarBg = "bg-danger", Total = 1890, IssuedDate = new DateTime(2024, 3, 12), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "paid", Client = "Greg Edwards", Role = "Sales Director", Avatar = "GE", AvatarBg = "bg-primary", Total = 8940, IssuedDate = new DateTime(2024, 4, 19), Balance = 0, BalanceStatus = "paid" },
                new Invoice { Status = "partial", Client = "Kelly Collins", Role = "Social Media Mgr", Avatar = "KC", AvatarBg = "bg-success", Total = 3560, IssuedDate = new DateTime(2024, 5, 26), Balance = 890, BalanceStatus = "unpaid" },
                new Invoice { Status = "downloaded", Client = "Russell Stewart", Role = "Embedded Eng", Avatar = "RS", AvatarBg = "bg-warning", Total = 4780, IssuedDate = new DateTime(2024, 6, 2), Balance = 680, BalanceStatus = "unpaid" },
                new Invoice { Status = "sent", Client = "Tiffany Morris", Role = "Customer Success", Avatar = "TM", AvatarBg = "bg-info", Total = 2340, IssuedDate = new DateTime(2024, 7, 9), Balance = 0, BalanceStatus = "paid" },
            };

            context.Invoices.AddRange(invoices);
            await context.SaveChangesAsync();
        }

        private static async Task SeedFeatures(ApplicationDbContext context)
        {
            context.Features.AddRange(
                new Feature { Icon = "fas fa-code", Color = "#7367f0", Title = "Quality Code", Description = "Code structure that all developers will easily understand and fall in love with.", SortOrder = 1 },
                new Feature { Icon = "fas fa-sync-alt", Color = "#00cfe8", Title = "Continuous Updates", Description = "Free updates for the next 12 months, including new demos and features.", SortOrder = 2 },
                new Feature { Icon = "fas fa-rocket", Color = "#28c76f", Title = "Starter-Kit", Description = "Start your project quickly without having to remove unnecessary features.", SortOrder = 3 },
                new Feature { Icon = "fas fa-plug", Color = "#ff9f43", Title = "API Ready", Description = "Just change the endpoint and see your own data loaded within seconds.", SortOrder = 4 },
                new Feature { Icon = "fas fa-headset", Color = "#ea5455", Title = "Excellent Support", Description = "An easy-to-follow doc with lots of references and code examples.", SortOrder = 5 },
                new Feature { Icon = "fas fa-book", Color = "#7367f0", Title = "Well Documented", Description = "An easy-to-follow doc with lots of references and code examples.", SortOrder = 6 }
            );
            await context.SaveChangesAsync();
        }

        private static async Task SeedTestimonials(ApplicationDbContext context)
        {
            context.Testimonials.AddRange(
                new Testimonial { Text = "Frest is hands down the most useful front end Bootstrap theme I've ever used. I can't wait to use it again for my next project.", Name = "Cecilia Payne", Role = "CEO of Airbnb", Initials = "CP", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)", SortOrder = 1 },
                new Testimonial { Text = "I've never used a theme as versatile and flexible as Frest. It's my go to for building dashboard sites on almost any project.", Name = "Eugenia Moore", Role = "Founder of Hubspot", Initials = "EM", AvatarGradient = "linear-gradient(135deg, #28c76f, #48da89)", SortOrder = 2 },
                new Testimonial { Text = "This template is really clean & well documented. The docs are really easy to understand and it's always easy to find a screenshot.", Name = "Curtis Fletcher", Role = "Design Lead at Dribbble", Initials = "CF", AvatarGradient = "linear-gradient(135deg, #00cfe8, #1ce7ff)", SortOrder = 3 },
                new Testimonial { Text = "All the requirements for developers have been taken into consideration, so I'm able to build any interface I want.", Name = "Sara Smith", Role = "Founder of Continental", Initials = "SS", AvatarGradient = "linear-gradient(135deg, #ff9f43, #ffb976)", SortOrder = 4 },
                new Testimonial { Text = "I've never used a theme as versatile and flexible as Frest. It's my go to for building dashboard sites on almost any project.", Name = "Eugenia Moore", Role = "Founder of Hubspot", Initials = "EM", AvatarGradient = "linear-gradient(135deg, #ea5455, #f08182)", SortOrder = 5 },
                new Testimonial { Text = "Lorem ipsum dolor sit amet consectetur adipisicing elit. Veniam nemo mollitia, ad eum officia numquam nostrum consequuntur!", Name = "Sara Smith", Role = "Founder of Continental", Initials = "SS", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)", SortOrder = 6 }
            );
            await context.SaveChangesAsync();
        }

        private static async Task SeedTeamMembers(ApplicationDbContext context)
        {
            context.TeamMembers.AddRange(
                new TeamMember { Name = "Sophie Gilbert", Role = "Project Manager", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)", SortOrder = 1 },
                new TeamMember { Name = "Paul Miles", Role = "UI Designer", AvatarGradient = "linear-gradient(135deg, #00cfe8, #1ce7ff)", SortOrder = 2 },
                new TeamMember { Name = "Nannie Ford", Role = "Development Lead", AvatarGradient = "linear-gradient(135deg, #28c76f, #48da89)", SortOrder = 3 },
                new TeamMember { Name = "Chris Watkins", Role = "Marketing Manager", AvatarGradient = "linear-gradient(135deg, #ff9f43, #ffb976)", SortOrder = 4 }
            );
            await context.SaveChangesAsync();
        }

        private static async Task SeedPricingPlans(ApplicationDbContext context)
        {
            // Home page pricing plans
            var basic = new PricingPlan { Name = "Basic", Tagline = "A simple start for everyone", Icon = "fas fa-paper-plane", MonthlyPrice = "0", AnnualPrice = "0", IsPopular = false, Page = "home", SortOrder = 1 };
            var team = new PricingPlan { Name = "Team", Tagline = "For small to medium businesses", Icon = "fas fa-users", MonthlyPrice = "49", AnnualPrice = "44", IsPopular = true, Page = "home", SortOrder = 2 };
            var enterprise = new PricingPlan { Name = "Enterprise", Tagline = "Solution for big organizations", Icon = "fas fa-building", MonthlyPrice = "99", AnnualPrice = "89", IsPopular = false, Page = "home", SortOrder = 3 };

            // Pricing page plans
            var starter = new PricingPlan { Name = "Starter", Description = "All the basics for business that are just getting started.", MonthlyPrice = "99", AnnualPrice = "84", ButtonStyle = "outline", Page = "pricing", SortOrder = 1 };
            var pro = new PricingPlan { Name = "Pro", Description = "Better for growing business that want more customers.", MonthlyPrice = "199", AnnualPrice = "169", ButtonStyle = "primary", Badge = "15% OFF", Page = "pricing", SortOrder = 2 };
            var enterprisePricing = new PricingPlan { Name = "Enterprise", Description = "Advance features for enterprise who need more customization.", MonthlyPrice = "499", AnnualPrice = "424", ButtonStyle = "outline", Page = "pricing", SortOrder = 3 };

            context.PricingPlans.AddRange(basic, team, enterprise, starter, pro, enterprisePricing);
            await context.SaveChangesAsync();

            // Home page features (stored as comma-separated in PricingFeature with IsIncluded = true for all, since home page shows all as included)
            var homeFeatures = new Dictionary<PricingPlan, List<string>>
            {
                { basic, new List<string> { "Timeline", "Basic search", "Live chat widget", "Email marketing", "Custom Forms", "Traffic analytics", "Basic Support" } },
                { team, new List<string> { "Everything in basic", "Timeline with database", "Advanced search", "Marketing automation", "Advanced chatbot", "Campaign management", "Collaboration tools" } },
                { enterprise, new List<string> { "Everything in premium", "Timeline with database", "Fuzzy search", "A/B testing sandbox", "Custom permissions", "Social media automation", "Sales automation tools" } },
            };

            foreach (var kv in homeFeatures)
            {
                int order = 0;
                foreach (var feat in kv.Value)
                {
                    context.PricingFeatures.Add(new PricingFeature { PricingPlanId = kv.Key.Id, Text = feat, IsIncluded = true, SortOrder = ++order });
                }
            }

            // Pricing page features
            var pricingFeatures = new Dictionary<PricingPlan, List<(string Text, bool Included)>>
            {
                { starter, new List<(string, bool)> { ("Up to 10 users", true), ("150+ components", true), ("Basic support on Github", true), ("Monthly updates", true), ("Integrations", false), ("Full Support", false) } },
                { pro, new List<(string, bool)> { ("Up to 10 users", true), ("150+ components", true), ("Basic support on Github", true), ("Monthly updates", true), ("Integrations", true), ("Full Support", false) } },
                { enterprisePricing, new List<(string, bool)> { ("Up to 10 users", true), ("150+ components", true), ("Basic support on Github", true), ("Monthly updates", true), ("Integrations", true), ("Full Support", true) } },
            };

            foreach (var kv in pricingFeatures)
            {
                int order = 0;
                foreach (var (text, included) in kv.Value)
                {
                    context.PricingFeatures.Add(new PricingFeature { PricingPlanId = kv.Key.Id, Text = text, IsIncluded = included, SortOrder = ++order });
                }
            }

            await context.SaveChangesAsync();
        }

        private static async Task SeedFAQs(ApplicationDbContext context)
        {
            // Home page FAQs
            context.FAQs.AddRange(
                new FAQ { Question = "Do you charge for each upgrade?", Answer = "Absolutely not! We do not charge for any upgrades. Our technical team is working hard to constantly improve and release new features as our users need them. We release updates and patches regularly.", Page = "home", SortOrder = 1 },
                new FAQ { Question = "Do I need to purchase a license for each website?", Answer = "Yes, each website requires a separate license. However, you can use the same license across different environments (development, staging, production) for the same website.", Page = "home", SortOrder = 2 },
                new FAQ { Question = "What is regular license?", Answer = "A regular license allows you to use the product for a single end product which end users can use for free. You cannot charge the end users for using the product.", Page = "home", SortOrder = 3 },
                new FAQ { Question = "What is extended license?", Answer = "An extended license allows you to charge users for using the product. This is typically used for SaaS applications or products where end users pay for access.", Page = "home", SortOrder = 4 },
                new FAQ { Question = "Which license is applicable for SASS application?", Answer = "You will need an extended license for SaaS applications. This is because your users will be paying for access to the features built with our template.", Page = "home", SortOrder = 5 },
                new FAQ { Question = "How long do I get free updates?", Answer = "You get free updates for the lifetime of the product. We are constantly improving and adding new features, and all updates are included in your purchase.", Page = "home", SortOrder = 6 }
            );

            // Pricing page FAQs
            context.FAQs.AddRange(
                new FAQ { Question = "What counts towards the 100 responses limit?", Answer = "We count all responses submitted through all your forms in a month. If you already received 100 responses this month, you won't be able to receive any more responses until next month when the counter resets.", Page = "pricing", SortOrder = 1 },
                new FAQ { Question = "How do you process payments?", Answer = "We accept Visa®, MasterCard®, American Express®, and PayPal®. So you can be confident that your credit card information will be kept safe and secure.", Page = "pricing", SortOrder = 2 },
                new FAQ { Question = "What payment methods do you accept?", Answer = "2Checkout accepts all types of credit and debit cards (Visa®, MasterCard®, American Express®, JCB®, Discover®, Diners Club®) as well as PayPal payments.", Page = "pricing", SortOrder = 3 },
                new FAQ { Question = "Do you have a money-back guarantee?", Answer = "Yes! You may request a refund within 48 hours of your purchase. If you have any issues, just contact our support team and we'll be happy to assist you.", Page = "pricing", SortOrder = 4 },
                new FAQ { Question = "I have more questions. Where can I get help?", Answer = "Please contact us if you have any other questions or concerns. We are always happy to help!", Page = "pricing", SortOrder = 5 }
            );

            await context.SaveChangesAsync();
        }

        private static async Task SeedStats(ApplicationDbContext context)
        {
            context.Stats.AddRange(
                new Stat { Icon = "fas fa-headset", Value = "7100", Suffix = "+", Label = "Support Tickets Resolved", SortOrder = 1 },
                new Stat { Icon = "fas fa-users", Value = "50000", Suffix = "+", Label = "Join creatives community", SortOrder = 2 },
                new Stat { Icon = "fas fa-star", Value = "4.8", Suffix = "/5", Label = "Highly Rated Products", SortOrder = 3 },
                new Stat { Icon = "fas fa-shield-alt", Value = "100", Suffix = "%", Label = "Money Back Guarantee", SortOrder = 4 }
            );
            await context.SaveChangesAsync();
        }

        private static async Task SeedComparisonFeatures(ApplicationDbContext context)
        {
            context.ComparisonFeatures.AddRange(
                new ComparisonFeature { Category = "Features", Name = "14-Day Free Trial", StarterValue = "true", ProValue = "true", EnterpriseValue = "true", SortOrder = 1 },
                new ComparisonFeature { Category = "Features", Name = "Components", StarterValue = "150+", ProValue = "500+", EnterpriseValue = "Unlimited", SortOrder = 2 },
                new ComparisonFeature { Category = "Features", Name = "Community Support", StarterValue = "true", ProValue = "true", EnterpriseValue = "true", SortOrder = 3 },
                new ComparisonFeature { Category = "Features", Name = "Integrations", StarterValue = "false", ProValue = "true", EnterpriseValue = "true", SortOrder = 4 },
                new ComparisonFeature { Category = "Features", Name = "Custom Fields", StarterValue = "false", ProValue = "25", EnterpriseValue = "Unlimited", SortOrder = 5 },
                new ComparisonFeature { Category = "Features", Name = "Social Media Automation", StarterValue = "false", ProValue = "true", EnterpriseValue = "true", SortOrder = 6 },
                new ComparisonFeature { Category = "Features", Name = "Priority Support", StarterValue = "false", ProValue = "false", EnterpriseValue = "true", SortOrder = 7 },
                new ComparisonFeature { Category = "Features", Name = "Campaign Management", StarterValue = "false", ProValue = "false", EnterpriseValue = "true", SortOrder = 8 },
                new ComparisonFeature { Category = "Features", Name = "Custom Permissions", StarterValue = "false", ProValue = "false", EnterpriseValue = "true", SortOrder = 9 }
            );
            await context.SaveChangesAsync();
        }

        private static async Task SeedKanbanBoard(ApplicationDbContext context)
        {
            var now = DateTime.UtcNow;

            var col1 = new KanbanColumn { Title = "In Progress", SortOrder = 1 };
            var col2 = new KanbanColumn { Title = "In Review", SortOrder = 2 };
            var col3 = new KanbanColumn { Title = "Done", SortOrder = 3 };

            context.KanbanColumns.AddRange(col1, col2, col3);
            await context.SaveChangesAsync();

            context.KanbanTasks.AddRange(
                new KanbanTask { Title = "Research FAQ page UX", Label = "UX", Views = 4, Comments = 12, Assignees = "JD,AK", AssigneeColors = "#7367f0,#28c76f", DueDate = now.AddDays(5), ColumnId = col1.Id, SortOrder = 1 },
                new KanbanTask { Title = "Review Javascript code", Label = "Code Review", Views = 2, Comments = 8, Assignees = "MR,LP", AssigneeColors = "#ff9f43,#ea5455", DueDate = now.AddDays(10), ColumnId = col1.Id, SortOrder = 2 },
                new KanbanTask { Title = "Review completed Apps", Label = "Info", Views = 8, Comments = 17, Assignees = "SK,TN", AssigneeColors = "#00cfe8,#a855f7", DueDate = now.AddDays(-3), ColumnId = col2.Id, SortOrder = 1 },
                new KanbanTask { Title = "Find new images for pages", Label = "Images", Image = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=250&fit=crop", Views = 10, Comments = 18, Assignees = "JD,AK,MR,LP", AssigneeColors = "#7367f0,#28c76f,#ff9f43,#ea5455", DueDate = now.AddDays(15), ColumnId = col2.Id, SortOrder = 2 },
                new KanbanTask { Title = "Forms & Tables section", Label = "App", Views = 1, Comments = 4, Assignees = "JD,AK,SK,TN", AssigneeColors = "#7367f0,#28c76f,#00cfe8,#a855f7", DueDate = now.AddDays(-15), ColumnId = col3.Id, SortOrder = 1 },
                new KanbanTask { Title = "Completed Charts & Maps", Label = "Charts & Maps", Views = 6, Comments = 21, Assignees = "MR", AssigneeColors = "#ff9f43", DueDate = now.AddDays(-10), ColumnId = col3.Id, SortOrder = 2 }
            );

            await context.SaveChangesAsync();
        }

        private static async Task SeedCalendarEvents(ApplicationDbContext context)
        {
            var now = DateTime.UtcNow;
            var y = now.Year;
            var m = now.Month;

            context.CalendarEvents.AddRange(
                new CalendarEvent { Title = "Design Review", StartDate = new DateTime(y, m, 8, 20, 10, 0), EndDate = new DateTime(y, m, 9, 20, 10, 0), Label = "business", AllDay = false, Url = "https://www.google.com", Location = "Office", Description = "Review the design for the new project" },
                new CalendarEvent { Title = "Meeting With Client", StartDate = new DateTime(y, m, 20, 10, 0, 0), EndDate = new DateTime(y, m, 20, 11, 30, 0), Label = "business", AllDay = false, Location = "Conference Room" },
                new CalendarEvent { Title = "Family Trip", StartDate = new DateTime(y, m, 22), EndDate = new DateTime(y, m, 24), Label = "family", AllDay = true, Location = "Beach Resort", Description = "Annual family vacation" },
                new CalendarEvent { Title = "Dinner", StartDate = new DateTime(y, m, 18, 12, 0, 0), EndDate = new DateTime(y, m, 18, 14, 0, 0), Label = "personal", AllDay = false, Location = "Restaurant", Description = "Dinner with friends" },
                new CalendarEvent { Title = "Dart Game?", StartDate = new DateTime(y, m, 18, 15, 0, 0), EndDate = new DateTime(y, m, 18, 17, 0, 0), Label = "etc", AllDay = false, Location = "Game Center" },
                new CalendarEvent { Title = "Doctor's Appointment", StartDate = new DateTime(y, m, 20, 12, 0, 0), EndDate = new DateTime(y, m, 20, 13, 0, 0), Label = "personal", AllDay = false, Location = "City Hospital", Description = "Annual checkup" },
                new CalendarEvent { Title = "Monthly Meeting", StartDate = new DateTime(y, m < 12 ? m + 1 : 1, 1, 10, 0, 0), EndDate = new DateTime(y, m < 12 ? m + 1 : 1, 1, 12, 0, 0), Label = "business", AllDay = false, Location = "Board Room", Description = "Monthly team sync" },
                new CalendarEvent { Title = "Birthday Party", StartDate = new DateTime(y, m, 18, 18, 0, 0), EndDate = new DateTime(y, m, 18, 22, 0, 0), Label = "personal", AllDay = false, Location = "Home" },
                new CalendarEvent { Title = "National Holiday", StartDate = new DateTime(y, m, 25), EndDate = new DateTime(y, m, 25), Label = "holiday", AllDay = true }
            );

            await context.SaveChangesAsync();
        }
    }
}
