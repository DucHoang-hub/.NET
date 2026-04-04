using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("EmailAttachments")]
    public class EmailAttachment
    {
        [Key]
        public int Id { get; set; }

        public int EmailId { get; set; }

        [Required]
        [StringLength(255)]
        public string FileName { get; set; } = string.Empty;

        [StringLength(50)]
        public string FileSize { get; set; } = string.Empty;

        [StringLength(20)]
        public string FileType { get; set; } = string.Empty; // "doc", "img", "pdf"

        // Navigation
        [ForeignKey("EmailId")]
        public virtual Email Email { get; set; } = null!;
    }
}
