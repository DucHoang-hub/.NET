using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Emails")]
    public class Email
    {
        [Key]
        public int Id { get; set; }

        // FK to mailbox owner
        public int? UserId { get; set; }

        [Required]
        [StringLength(100)]
        public string Sender { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        [EmailAddress]
        public string SenderEmail { get; set; } = string.Empty;

        [StringLength(500)]
        public string? AvatarUrl { get; set; }

        // Recipient info (for sent/compose emails)
        [StringLength(100)]
        public string? RecipientName { get; set; }

        [StringLength(200)]
        public string? RecipientEmail { get; set; }

        [StringLength(200)]
        public string? CcEmails { get; set; }

        [StringLength(200)]
        public string? BccEmails { get; set; }

        [Required]
        [StringLength(500)]
        public string Subject { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Preview { get; set; } = string.Empty;

        [Column(TypeName = "nvarchar(max)")]
        public string Body { get; set; } = string.Empty;

        public DateTime Date { get; set; } = DateTime.UtcNow;

        public bool IsUnread { get; set; } = true;

        public bool IsStarred { get; set; } = false;

        [StringLength(50)]
        public string Folder { get; set; } = "inbox";

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Navigation
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        public virtual ICollection<EmailAttachment> Attachments { get; set; } = new List<EmailAttachment>();
        public virtual ICollection<EmailLabel> EmailLabels { get; set; } = new List<EmailLabel>();
    }
}
