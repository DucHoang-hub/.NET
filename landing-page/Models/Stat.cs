using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Stats")]
    public class Stat
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Icon { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Value { get; set; } = string.Empty;

        [StringLength(10)]
        public string Suffix { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Label { get; set; } = string.Empty;

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;
    }
}
