using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/kanban")]
    [ApiController]
    public class KanbanApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public KanbanApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/kanban/board — Full board with columns and tasks
        /// </summary>
        [HttpGet("board")]
        public async Task<IActionResult> GetBoard()
        {
            var columns = await _context.KanbanColumns
                .Include(c => c.Tasks.OrderBy(t => t.SortOrder))
                    .ThenInclude(t => t.Assignees)
                        .ThenInclude(a => a.User)
                .OrderBy(c => c.SortOrder)
                .ToListAsync();

            var result = columns.Select(col => new
            {
                id = col.Id,
                title = col.Title,
                tasks = col.Tasks.Select(t => new
                {
                    id = t.Id,
                    title = t.Title,
                    label = t.Label,
                    image = t.Image,
                    views = t.Views,
                    comments = t.Comments,
                    assignees = t.Assignees.Select(a => GetInitials(a.User.FullName ?? a.User.Username)).ToArray(),
                    assigneeColors = t.Assignees.Select(_ => "#7367f0").ToArray(), // default color
                    assigneeDetails = t.Assignees.Select(a => new
                    {
                        userId = a.UserId,
                        name = a.User.FullName ?? a.User.Username,
                        avatar = a.User.AvatarUrl
                    }),
                    dueDate = t.DueDate?.ToString("yyyy-MM-dd"),
                    description = t.Description,
                    columnId = t.ColumnId
                })
            });

            return Ok(new { data = result });
        }

        /// <summary>
        /// POST /api/v1/kanban/columns — Create a new column
        /// </summary>
        [HttpPost("columns")]
        public async Task<IActionResult> CreateColumn([FromBody] KanbanColumnDto dto)
        {
            var maxOrder = await _context.KanbanColumns.MaxAsync(c => (int?)c.SortOrder) ?? 0;

            var column = new KanbanColumn
            {
                Title = dto.Title,
                SortOrder = maxOrder + 1
            };

            _context.KanbanColumns.Add(column);
            await _context.SaveChangesAsync();

            return Ok(new { data = new { id = column.Id, title = column.Title, tasks = Array.Empty<object>() } });
        }

        /// <summary>
        /// PUT /api/v1/kanban/columns/{id} — Rename column
        /// </summary>
        [HttpPut("columns/{id}")]
        public async Task<IActionResult> UpdateColumn(int id, [FromBody] KanbanColumnDto dto)
        {
            var column = await _context.KanbanColumns.FindAsync(id);
            if (column == null) return NotFound(new { error = "Column not found" });

            column.Title = dto.Title;
            await _context.SaveChangesAsync();

            return Ok(new { data = new { id = column.Id, title = column.Title } });
        }

        /// <summary>
        /// DELETE /api/v1/kanban/columns/{id}
        /// </summary>
        [HttpDelete("columns/{id}")]
        public async Task<IActionResult> DeleteColumn(int id)
        {
            var column = await _context.KanbanColumns.Include(c => c.Tasks).FirstOrDefaultAsync(c => c.Id == id);
            if (column == null) return NotFound(new { error = "Column not found" });

            _context.KanbanColumns.Remove(column);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Column deleted" });
        }

        /// <summary>
        /// POST /api/v1/kanban/tasks — Create a new task
        /// </summary>
        [HttpPost("tasks")]
        public async Task<IActionResult> CreateTask([FromBody] KanbanTaskDto dto)
        {
            var column = await _context.KanbanColumns.FindAsync(dto.ColumnId);
            if (column == null) return NotFound(new { error = "Column not found" });

            var maxOrder = await _context.KanbanTasks
                .Where(t => t.ColumnId == dto.ColumnId)
                .MaxAsync(t => (int?)t.SortOrder) ?? 0;

            var task = new KanbanTask
            {
                Title = dto.Title,
                Label = dto.Label ?? "UX",
                Image = dto.Image,
                Views = 0,
                Comments = 0,
                DueDate = dto.DueDate,
                Description = dto.Description ?? "",
                ColumnId = dto.ColumnId,
                CreatedByUserId = dto.CreatedByUserId,
                SortOrder = maxOrder + 1
            };

            _context.KanbanTasks.Add(task);
            await _context.SaveChangesAsync();

            // Add assignees if provided
            if (dto.AssigneeUserIds != null && dto.AssigneeUserIds.Any())
            {
                foreach (var userId in dto.AssigneeUserIds)
                {
                    _context.KanbanTaskAssignees.Add(new KanbanTaskAssignee
                    {
                        KanbanTaskId = task.Id,
                        UserId = userId
                    });
                }
                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                data = new
                {
                    id = task.Id,
                    title = task.Title,
                    label = task.Label,
                    image = task.Image,
                    views = task.Views,
                    comments = task.Comments,
                    assignees = Array.Empty<string>(),
                    assigneeColors = Array.Empty<string>(),
                    dueDate = task.DueDate?.ToString("yyyy-MM-dd"),
                    description = task.Description,
                    columnId = task.ColumnId
                }
            });
        }

        /// <summary>
        /// PUT /api/v1/kanban/tasks/{id} — Update a task
        /// </summary>
        [HttpPut("tasks/{id}")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] KanbanTaskDto dto)
        {
            var task = await _context.KanbanTasks.FindAsync(id);
            if (task == null) return NotFound(new { error = "Task not found" });

            task.Title = dto.Title;
            task.Label = dto.Label ?? task.Label;
            task.DueDate = dto.DueDate ?? task.DueDate;
            task.Description = dto.Description ?? task.Description;
            task.UpdatedAt = DateTime.UtcNow;

            if (dto.ColumnId > 0 && dto.ColumnId != task.ColumnId)
            {
                task.ColumnId = dto.ColumnId;
            }

            // Update assignees if provided
            if (dto.AssigneeUserIds != null)
            {
                var existingAssignees = await _context.KanbanTaskAssignees
                    .Where(a => a.KanbanTaskId == id)
                    .ToListAsync();
                _context.KanbanTaskAssignees.RemoveRange(existingAssignees);

                foreach (var userId in dto.AssigneeUserIds)
                {
                    _context.KanbanTaskAssignees.Add(new KanbanTaskAssignee
                    {
                        KanbanTaskId = id,
                        UserId = userId
                    });
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Task updated" });
        }

        /// <summary>
        /// PATCH /api/v1/kanban/tasks/{id}/move — Move task to another column
        /// </summary>
        [HttpPatch("tasks/{id}/move")]
        public async Task<IActionResult> MoveTask(int id, [FromBody] MoveTaskDto dto)
        {
            var task = await _context.KanbanTasks.FindAsync(id);
            if (task == null) return NotFound(new { error = "Task not found" });

            var targetColumn = await _context.KanbanColumns.FindAsync(dto.TargetColumnId);
            if (targetColumn == null) return NotFound(new { error = "Target column not found" });

            task.ColumnId = dto.TargetColumnId;
            task.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Task moved" });
        }

        /// <summary>
        /// DELETE /api/v1/kanban/tasks/{id}
        /// </summary>
        [HttpDelete("tasks/{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.KanbanTasks
                .Include(t => t.Assignees)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (task == null) return NotFound(new { error = "Task not found" });

            _context.KanbanTasks.Remove(task);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Task deleted" });
        }

        private static string GetInitials(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) return "?";
            var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length >= 2)
                return $"{parts[0][0]}{parts[^1][0]}".ToUpper();
            return name[..Math.Min(2, name.Length)].ToUpper();
        }
    }

    // ===== DTOs =====
    public class KanbanColumnDto
    {
        public string Title { get; set; } = string.Empty;
    }

    public class KanbanTaskDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Label { get; set; }
        public string? Image { get; set; }
        public List<int>? AssigneeUserIds { get; set; }
        public int? CreatedByUserId { get; set; }
        public DateTime? DueDate { get; set; }
        public string? Description { get; set; }
        public int ColumnId { get; set; }
    }

    public class MoveTaskDto
    {
        public int TargetColumnId { get; set; }
    }
}
