using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Features")]
    public class Feature
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Icon { get; set; } = string.Empty;

        [StringLength(20)]
        public string Color { get; set; } = "#7367f0";

        [Required]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;
    }
}
