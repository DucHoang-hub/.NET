using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Invoices")]
    public class Invoice
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(20)]
        public string InvoiceNumber { get; set; } = string.Empty;

        // FK to customer (was: string Client, Role, Avatar, AvatarBg)
        public int CustomerId { get; set; }

        // FK to order (was: missing)
        public int? OrderId { get; set; }

        // FK to admin user who created the invoice
        public int CreatedByUserId { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "draft"; // draft, sent, paid, partial, overdue, cancelled

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal PaidAmount { get; set; } = 0;

        public DateTime IssuedDate { get; set; } = DateTime.UtcNow;

        public DateTime? DueDate { get; set; }

        [Column(TypeName = "nvarchar(max)")]
        public string? Notes { get; set; }

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Computed (not stored in DB)
        [NotMapped]
        public decimal Balance => Total - PaidAmount;

        [NotMapped]
        public string BalanceStatus => Balance <= 0 ? "paid" : "unpaid";

        // Navigation
        [ForeignKey("CustomerId")]
        public virtual User Customer { get; set; } = null!;

        [ForeignKey("OrderId")]
        public virtual Order? Order { get; set; }

        [ForeignKey("CreatedByUserId")]
        public virtual User CreatedByUser { get; set; } = null!;

        public virtual ICollection<InvoiceItem> InvoiceItems { get; set; } = new List<InvoiceItem>();
    }
}
