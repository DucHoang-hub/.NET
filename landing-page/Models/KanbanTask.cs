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

        public DateTime? DueDate { get; set; }

        [StringLength(2000)]
        public string Description { get; set; } = string.Empty;

        public int SortOrder { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Foreign Keys
        public int ColumnId { get; set; }

        public int? CreatedByUserId { get; set; }

        // Navigation
        [ForeignKey("ColumnId")]
        public virtual KanbanColumn? Column { get; set; }

        [ForeignKey("CreatedByUserId")]
        public virtual User? CreatedByUser { get; set; }

        // Many-to-Many assignees (replaces comma-separated Assignees/AssigneeColors strings)
        public virtual ICollection<KanbanTaskAssignee> Assignees { get; set; } = new List<KanbanTaskAssignee>();
    }
}
