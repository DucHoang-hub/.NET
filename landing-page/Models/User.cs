using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Users")]
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(256)]
        public string PasswordHash { get; set; } = string.Empty;

        [StringLength(100)]
        public string? FullName { get; set; }

        [StringLength(20)]
        public string? Phone { get; set; }

        [StringLength(500)]
        public string? AvatarUrl { get; set; }

        [StringLength(100)]
        public string? Department { get; set; }

        [StringLength(100)]
        public string? JobTitle { get; set; }

        [StringLength(100)]
        public string? Company { get; set; }

        [StringLength(100)]
        public string? Country { get; set; }

        [StringLength(50)]
        public string? Plan { get; set; }  // Basic, Company, Enterprise, Team

        [StringLength(50)]
        public string? Billing { get; set; }  // Auto Debit, Manual - Paypal, Manual - Cash

        [StringLength(20)]
        public string Status { get; set; } = "Active";  // Active, Inactive, Pending

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public DateTime? LastLoginAt { get; set; }

        // Foreign Keys
        public int? RoleId { get; set; }

        public int? CreatedBy { get; set; }

        // Navigation Properties
        [ForeignKey("RoleId")]
        public virtual Role? Role { get; set; }

        [ForeignKey("CreatedBy")]
        public virtual User? Creator { get; set; }

        // Reverse navigations
        public virtual ICollection<Order> CustomerOrders { get; set; } = new List<Order>();
        public virtual ICollection<Address> Addresses { get; set; } = new List<Address>();
        public virtual ICollection<Invoice> CustomerInvoices { get; set; } = new List<Invoice>();
        public virtual ICollection<CalendarEvent> CalendarEvents { get; set; } = new List<CalendarEvent>();
        public virtual ICollection<Email> Emails { get; set; } = new List<Email>();
        public virtual ICollection<KanbanTaskAssignee> KanbanAssignments { get; set; } = new List<KanbanTaskAssignee>();
        public virtual ICollection<KanbanTask> CreatedKanbanTasks { get; set; } = new List<KanbanTask>();
        public virtual ICollection<ContactMessage> ContactMessages { get; set; } = new List<ContactMessage>();
    }
}
