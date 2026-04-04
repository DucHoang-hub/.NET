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

        // ===== Core Entities =====
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }

        // ===== eCommerce =====
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        // ===== Email =====
        public DbSet<Email> Emails { get; set; }
        public DbSet<EmailAttachment> EmailAttachments { get; set; }

        // ===== Invoice =====
        public DbSet<Invoice> Invoices { get; set; }

        // ===== Kanban =====
        public DbSet<KanbanColumn> KanbanColumns { get; set; }
        public DbSet<KanbanTask> KanbanTasks { get; set; }

        // ===== Calendar =====
        public DbSet<CalendarEvent> CalendarEvents { get; set; }

        // ===== Landing Page =====
        public DbSet<Feature> Features { get; set; }
        public DbSet<Testimonial> Testimonials { get; set; }
        public DbSet<TeamMember> TeamMembers { get; set; }
        public DbSet<PricingPlan> PricingPlans { get; set; }
        public DbSet<PricingFeature> PricingFeatures { get; set; }
        public DbSet<FAQ> FAQs { get; set; }
        public DbSet<Stat> Stats { get; set; }
        public DbSet<ComparisonFeature> ComparisonFeatures { get; set; }

        // ===== Contact =====
        public DbSet<ContactMessage> ContactMessages { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ===== User - Role Relationship =====
            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.SetNull);

            // ===== RolePermission Composite Index =====
            modelBuilder.Entity<RolePermission>()
                .HasIndex(rp => new { rp.RoleId, rp.PermissionId })
                .IsUnique();

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Role)
                .WithMany(r => r.RolePermissions)
                .HasForeignKey(rp => rp.RoleId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(rp => rp.PermissionId)
                .OnDelete(DeleteBehavior.Cascade);

            // ===== Email - Attachments =====
            modelBuilder.Entity<EmailAttachment>()
                .HasOne(ea => ea.Email)
                .WithMany(e => e.Attachments)
                .HasForeignKey(ea => ea.EmailId)
                .OnDelete(DeleteBehavior.Cascade);

            // ===== Order - OrderItems =====
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ===== PricingPlan - PricingFeatures =====
            modelBuilder.Entity<PricingFeature>()
                .HasOne(pf => pf.PricingPlan)
                .WithMany(pp => pp.Features)
                .HasForeignKey(pf => pf.PricingPlanId)
                .OnDelete(DeleteBehavior.Cascade);

            // ===== Indexes =====
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.Code)
                .IsUnique();

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.Category);

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.Status);

            modelBuilder.Entity<Email>()
                .HasIndex(e => e.Folder);

            modelBuilder.Entity<Email>()
                .HasIndex(e => e.IsUnread);

            modelBuilder.Entity<Invoice>()
                .HasIndex(i => i.Status);

            modelBuilder.Entity<Invoice>()
                .HasIndex(i => i.Client);

            // ===== Kanban Relationships =====
            modelBuilder.Entity<KanbanTask>()
                .HasOne(t => t.Column)
                .WithMany(c => c.Tasks)
                .HasForeignKey(t => t.ColumnId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<KanbanColumn>()
                .HasIndex(c => c.SortOrder);

            // ===== Calendar Index =====
            modelBuilder.Entity<CalendarEvent>()
                .HasIndex(e => e.Label);

            modelBuilder.Entity<CalendarEvent>()
                .HasIndex(e => new { e.StartDate, e.EndDate });
        }
    }
}
