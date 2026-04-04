using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("KanbanTasks")]
    public class KanbanTask
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(50)]
        public string Label { get; set; } = "UX";

        [StringLength(500)]
        public string? Image { get; set; }

        public int Views { get; set; }

        public int Comments { get; set; }

        /// <summary>
        /// Comma-separated assignee initials, e.g. "JD,AK"
        /// </summary>
        [StringLength(200)]
        public string Assignees { get; set; } = string.Empty;

        /// <summary>
        /// Comma-separated hex colors for assignees, e.g. "#7367f0,#28c76f"
        /// </summary>
        [StringLength(500)]
        public string AssigneeColors { get; set; } = string.Empty;

        public DateTime? DueDate { get; set; }

        [StringLength(2000)]
        public string Description { get; set; } = string.Empty;

        public int SortOrder { get; set; }

        // Foreign Key
        public int ColumnId { get; set; }

        [ForeignKey("ColumnId")]
        public KanbanColumn? Column { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
