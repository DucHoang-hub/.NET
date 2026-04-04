using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Emails")]
    public class Email
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Sender { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        [EmailAddress]
        public string SenderEmail { get; set; } = string.Empty;

        [StringLength(500)]
        public string? AvatarUrl { get; set; }

        [Required]
        [StringLength(500)]
        public string Subject { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Preview { get; set; } = string.Empty;

        [Column(TypeName = "nvarchar(max)")]
        public string Body { get; set; } = string.Empty;

        [StringLength(20)]
        public string Time { get; set; } = string.Empty;

        public DateTime Date { get; set; } = DateTime.UtcNow;

        public bool IsUnread { get; set; } = true;

        public bool IsStarred { get; set; } = false;

        [StringLength(50)]
        public string Folder { get; set; } = "inbox";

        // Comma-separated labels: "work,company,important,private"
        [StringLength(200)]
        public string Labels { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual ICollection<EmailAttachment> Attachments { get; set; } = new List<EmailAttachment>();
    }
}
