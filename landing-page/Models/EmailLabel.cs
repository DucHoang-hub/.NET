using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("EmailLabels")]
    public class EmailLabel
    {
        [Key]
        public int Id { get; set; }

        public int EmailId { get; set; }

        [Required]
        [StringLength(50)]
        public string Label { get; set; } = string.Empty;

        // Navigation
        [ForeignKey("EmailId")]
        public virtual Email Email { get; set; } = null!;
    }
}
