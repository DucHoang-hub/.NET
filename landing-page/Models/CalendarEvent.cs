using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("CalendarEvents")]
    public class CalendarEvent
    {
        [Key]
        public int Id { get; set; }

        // FK to event owner/creator
        public int? UserId { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        public DateTime StartDate { get; set; }

        public DateTime EndDate { get; set; }

        [Required]
        [StringLength(30)]
        public string Label { get; set; } = "personal"; // personal, business, family, holiday, etc

        public bool AllDay { get; set; }

        [StringLength(500)]
        public string? Url { get; set; }

        [StringLength(200)]
        public string? Location { get; set; }

        [StringLength(2000)]
        public string? Description { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Navigation
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }
    }
}
