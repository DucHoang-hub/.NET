using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("TeamMembers")]
    public class TeamMember
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(100)]
        public string Role { get; set; } = string.Empty;

        [StringLength(200)]
        public string AvatarGradient { get; set; } = string.Empty;

        [StringLength(500)]
        public string? AvatarUrl { get; set; }

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;
    }
}
