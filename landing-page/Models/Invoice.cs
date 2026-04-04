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
        public string Status { get; set; } = "draft"; // sent, paid, draft, downloaded, past-due, partial

        [Required]
        [StringLength(150)]
        public string Client { get; set; } = string.Empty;

        [StringLength(100)]
        public string Role { get; set; } = string.Empty;

        [StringLength(10)]
        public string Avatar { get; set; } = string.Empty; // Initials e.g. "JS"

        [StringLength(20)]
        public string AvatarBg { get; set; } = "bg-primary";

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }

        public DateTime IssuedDate { get; set; } = DateTime.UtcNow;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Balance { get; set; }

        [StringLength(10)]
        public string BalanceStatus { get; set; } = "unpaid"; // "paid" or "unpaid"

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
