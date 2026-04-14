using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Models;

namespace FrestLandingPage.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // ===== User & RBAC =====
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }

        // ===== E-Commerce / Sales =====
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Address> Addresses { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<InvoiceItem> InvoiceItems { get; set; }

        // ===== Email =====
        public DbSet<Email> Emails { get; set; }
        public DbSet<EmailAttachment> EmailAttachments { get; set; }
        public DbSet<EmailLabel> EmailLabels { get; set; }

        // ===== Kanban =====
        public DbSet<KanbanColumn> KanbanColumns { get; set; }
        public DbSet<KanbanTask> KanbanTasks { get; set; }
        public DbSet<KanbanTaskAssignee> KanbanTaskAssignees { get; set; }

        // ===== Calendar =====
        public DbSet<CalendarEvent> CalendarEvents { get; set; }

        // ===== Contact =====
        public DbSet<ContactMessage> ContactMessages { get; set; }

        // ===== Logistics =====
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<Shipment> Shipments { get; set; }

        //===== Shopping Cart & Wishlist =====
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<WishlistItem> WishlistItems { get; set; }

        // ===== Landing Page / CMS =====
        public DbSet<Feature> Features { get; set; }
        public DbSet<Testimonial> Testimonials { get; set; }
        public DbSet<PricingPlan> PricingPlans { get; set; }
        public DbSet<PricingFeature> PricingFeatures { get; set; }
        public DbSet<ComparisonFeature> ComparisonFeatures { get; set; }
        public DbSet<FAQ> FAQs { get; set; }
        public DbSet<Stat> Stats { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ===== INDEXES =====

            // Logistics
            modelBuilder.Entity<Vehicle>()
                .HasIndex(v => v.VehicleId)
                .IsUnique();

            modelBuilder.Entity<Shipment>()
                .HasIndex(s => s.ShipmentId)
                .IsUnique();

            // User unique indexes
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Product & Category indexes
            modelBuilder.Entity<Product>()
                .HasIndex(p => p.Code)
                .IsUnique();

            modelBuilder.Entity<Category>()
                .HasIndex(c => c.Name)
                .IsUnique();

            // Invoice unique number
            modelBuilder.Entity<Invoice>()
                .HasIndex(i => i.InvoiceNumber)
                .IsUnique();

            // Role unique name
            modelBuilder.Entity<Role>()
                .HasIndex(r => r.Name)
                .IsUnique();

            // Permission unique name
            modelBuilder.Entity<Permission>()
                .HasIndex(p => p.Name)
                .IsUnique();

            // ===== COMPOSITE UNIQUE INDEXES =====

            // RolePermission: prevent duplicate role-permission pairs
            modelBuilder.Entity<RolePermission>()
                .HasIndex(rp => new { rp.RoleId, rp.PermissionId })
                .IsUnique();

            // KanbanTaskAssignee: prevent duplicate assignments
            modelBuilder.Entity<KanbanTaskAssignee>()
                .HasIndex(kta => new { kta.KanbanTaskId, kta.UserId })
                .IsUnique();

            // EmailLabel: prevent duplicate labels on same email
            modelBuilder.Entity<EmailLabel>()
                .HasIndex(el => new { el.EmailId, el.Label })
                .IsUnique();

            // ===== RELATIONSHIPS =====

            // User → Role (Many-to-One)
            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.SetNull);

            // User → Creator (self-referencing)
            modelBuilder.Entity<User>()
                .HasOne(u => u.Creator)
                .WithMany()
                .HasForeignKey(u => u.CreatedBy)
                .OnDelete(DeleteBehavior.NoAction);

            // Address → User
            modelBuilder.Entity<Address>()
                .HasOne(a => a.User)
                .WithMany(u => u.Addresses)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Category → ParentCategory (self-referencing hierarchy)
            modelBuilder.Entity<Category>()
                .HasOne(c => c.ParentCategory)
                .WithMany(c => c.SubCategories)
                .HasForeignKey(c => c.ParentCategoryId)
                .OnDelete(DeleteBehavior.NoAction);

            // Product → Category
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);

            // Product → Creator
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Creator)
                .WithMany()
                .HasForeignKey(p => p.CreatedBy)
                .OnDelete(DeleteBehavior.NoAction);

            // Order → Customer (User)
            modelBuilder.Entity<Order>()
                .HasOne(o => o.Customer)
                .WithMany(u => u.CustomerOrders)
                .HasForeignKey(o => o.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Order → ShippingAddress
            modelBuilder.Entity<Order>()
                .HasOne(o => o.ShippingAddress)
                .WithMany()
                .HasForeignKey(o => o.ShippingAddressId)
                .OnDelete(DeleteBehavior.NoAction);

            // Order → Creator
            modelBuilder.Entity<Order>()
                .HasOne(o => o.Creator)
                .WithMany()
                .HasForeignKey(o => o.CreatedBy)
                .OnDelete(DeleteBehavior.NoAction);

            // OrderItem → Order
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // OrderItem → Product
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // Invoice → Customer
            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.Customer)
                .WithMany(u => u.CustomerInvoices)
                .HasForeignKey(i => i.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Invoice → Order (1-to-1 optional)
            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.Order)
                .WithOne(o => o.Invoice)
                .HasForeignKey<Invoice>(i => i.OrderId)
                .OnDelete(DeleteBehavior.NoAction);

            // Invoice → CreatedByUser
            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.CreatedByUser)
                .WithMany()
                .HasForeignKey(i => i.CreatedByUserId)
                .OnDelete(DeleteBehavior.NoAction);

            // InvoiceItem → Invoice
            modelBuilder.Entity<InvoiceItem>()
                .HasOne(ii => ii.Invoice)
                .WithMany(i => i.InvoiceItems)
                .HasForeignKey(ii => ii.InvoiceId)
                .OnDelete(DeleteBehavior.Cascade);

            // InvoiceItem → Product (optional)
            modelBuilder.Entity<InvoiceItem>()
                .HasOne(ii => ii.Product)
                .WithMany(p => p.InvoiceItems)
                .HasForeignKey(ii => ii.ProductId)
                .OnDelete(DeleteBehavior.NoAction);

            // KanbanTask → CreatedByUser
            modelBuilder.Entity<KanbanTask>()
                .HasOne(kt => kt.CreatedByUser)
                .WithMany(u => u.CreatedKanbanTasks)
                .HasForeignKey(kt => kt.CreatedByUserId)
                .OnDelete(DeleteBehavior.NoAction);

            // KanbanTaskAssignee → KanbanTask
            modelBuilder.Entity<KanbanTaskAssignee>()
                .HasOne(kta => kta.KanbanTask)
                .WithMany(kt => kt.Assignees)
                .HasForeignKey(kta => kta.KanbanTaskId)
                .OnDelete(DeleteBehavior.Cascade);

            // KanbanTaskAssignee → User
            modelBuilder.Entity<KanbanTaskAssignee>()
                .HasOne(kta => kta.User)
                .WithMany(u => u.KanbanAssignments)
                .HasForeignKey(kta => kta.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Email → User (mailbox owner)
            modelBuilder.Entity<Email>()
                .HasOne(e => e.User)
                .WithMany(u => u.Emails)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            // EmailLabel → Email
            modelBuilder.Entity<EmailLabel>()
                .HasOne(el => el.Email)
                .WithMany(e => e.EmailLabels)
                .HasForeignKey(el => el.EmailId)
                .OnDelete(DeleteBehavior.Cascade);

            // EmailAttachment → Email
            modelBuilder.Entity<EmailAttachment>()
                .HasOne(ea => ea.Email)
                .WithMany(e => e.Attachments)
                .HasForeignKey(ea => ea.EmailId)
                .OnDelete(DeleteBehavior.Cascade);

            // CalendarEvent → User
            modelBuilder.Entity<CalendarEvent>()
                .HasOne(ce => ce.User)
                .WithMany(u => u.CalendarEvents)
                .HasForeignKey(ce => ce.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            // ContactMessage → User (optional)
            modelBuilder.Entity<ContactMessage>()
                .HasOne(cm => cm.User)
                .WithMany(u => u.ContactMessages)
                .HasForeignKey(cm => cm.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            // ===== GLOBAL QUERY FILTERS (Soft Delete) =====
            modelBuilder.Entity<User>().HasQueryFilter(u => !u.IsDeleted);
            modelBuilder.Entity<Product>().HasQueryFilter(p => !p.IsDeleted);
            modelBuilder.Entity<Order>().HasQueryFilter(o => !o.IsDeleted);
            modelBuilder.Entity<Invoice>().HasQueryFilter(i => !i.IsDeleted);
            modelBuilder.Entity<Email>().HasQueryFilter(e => !e.IsDeleted);
        }
    }
}
