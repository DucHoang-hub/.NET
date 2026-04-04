using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("FAQs")]
    public class FAQ
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(500)]
        public string Question { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "nvarchar(max)")]
        public string Answer { get; set; } = string.Empty;

        [StringLength(50)]
        public string Page { get; set; } = "home"; // "home" or "pricing"

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;
    }
}
