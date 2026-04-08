using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("KanbanTaskAssignees")]
    public class KanbanTaskAssignee
    {
        [Key]
        public int Id { get; set; }

        public int KanbanTaskId { get; set; }

        public int UserId { get; set; }

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("KanbanTaskId")]
        public virtual KanbanTask KanbanTask { get; set; } = null!;

        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;
    }
}
