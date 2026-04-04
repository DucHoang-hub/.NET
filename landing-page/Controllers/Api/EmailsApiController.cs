using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/emails")]
    [ApiController]
    public class EmailsApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmailsApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/emails?folder=inbox&label=work&search=keyword
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? folder = null,
            [FromQuery] string? label = null,
            [FromQuery] string? search = null,
            [FromQuery] bool? starred = null)
        {
            var query = _context.Emails
                .Include(e => e.Attachments)
                .AsQueryable();

            // Filter by folder
            if (!string.IsNullOrWhiteSpace(folder))
                query = query.Where(e => e.Folder == folder);

            // Filter by starred
            if (starred == true)
                query = query.Where(e => e.IsStarred);

            // Filter by label
            if (!string.IsNullOrWhiteSpace(label))
                query = query.Where(e => e.Labels.Contains(label));

            // Search
            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(e =>
                    e.Sender.Contains(search) ||
                    e.Subject.Contains(search) ||
                    e.Preview.Contains(search));

            var emails = await query
                .OrderByDescending(e => e.Date)
                .ToListAsync();

            // Map to response DTO
            var result = emails.Select(e => new
            {
                e.Id,
                sender = e.Sender,
                email = e.SenderEmail,
                avatar = e.AvatarUrl,
                subject = e.Subject,
                preview = e.Preview,
                body = e.Body,
                time = e.Time,
                date = e.Date.ToString("MMMM d'th' yyyy, hh:mm tt"),
                unread = e.IsUnread,
                starred = e.IsStarred,
                labels = string.IsNullOrWhiteSpace(e.Labels) ? new string[0] : e.Labels.Split(',', StringSplitOptions.RemoveEmptyEntries),
                folder = e.Folder,
                attachments = e.Attachments.Select(a => new
                {
                    name = a.FileName,
                    size = a.FileSize,
                    type = a.FileType
                })
            });

            return Ok(new { data = result, total = result.Count() });
        }

        /// <summary>
        /// GET /api/v1/emails/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var email = await _context.Emails
                .Include(e => e.Attachments)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            return Ok(new
            {
                data = new
                {
                    email.Id,
                    sender = email.Sender,
                    email = email.SenderEmail,
                    avatar = email.AvatarUrl,
                    subject = email.Subject,
                    preview = email.Preview,
                    body = email.Body,
                    time = email.Time,
                    date = email.Date.ToString("MMMM d'th' yyyy, hh:mm tt"),
                    unread = email.IsUnread,
                    starred = email.IsStarred,
                    labels = string.IsNullOrWhiteSpace(email.Labels) ? new string[0] : email.Labels.Split(',', StringSplitOptions.RemoveEmptyEntries),
                    folder = email.Folder,
                    attachments = email.Attachments.Select(a => new
                    {
                        name = a.FileName,
                        size = a.FileSize,
                        type = a.FileType
                    })
                }
            });
        }

        /// <summary>
        /// POST /api/v1/emails - Create/send email
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Email email)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            email.CreatedAt = DateTime.UtcNow;
            _context.Emails.Add(email);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = email.Id }, new { data = email });
        }

        /// <summary>
        /// PUT /api/v1/emails/{id} - Update email (star, read status, folder, labels)
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] EmailUpdateDto dto)
        {
            var email = await _context.Emails.FindAsync(id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            if (dto.IsUnread.HasValue)
                email.IsUnread = dto.IsUnread.Value;

            if (dto.IsStarred.HasValue)
                email.IsStarred = dto.IsStarred.Value;

            if (dto.Folder != null)
                email.Folder = dto.Folder;

            if (dto.Labels != null)
                email.Labels = dto.Labels;

            await _context.SaveChangesAsync();
            return Ok(new { data = email, message = "Email updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/emails/{id}
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var email = await _context.Emails
                .Include(e => e.Attachments)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            _context.Emails.Remove(email);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Email deleted successfully" });
        }

        /// <summary>
        /// PATCH /api/v1/emails/{id}/star - Toggle star
        /// </summary>
        [HttpPatch("{id}/star")]
        public async Task<IActionResult> ToggleStar(int id)
        {
            var email = await _context.Emails.FindAsync(id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            email.IsStarred = !email.IsStarred;
            await _context.SaveChangesAsync();

            return Ok(new { starred = email.IsStarred });
        }

        /// <summary>
        /// PATCH /api/v1/emails/{id}/read - Mark as read/unread
        /// </summary>
        [HttpPatch("{id}/read")]
        public async Task<IActionResult> ToggleRead(int id)
        {
            var email = await _context.Emails.FindAsync(id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            email.IsUnread = !email.IsUnread;
            await _context.SaveChangesAsync();

            return Ok(new { unread = email.IsUnread });
        }
    }

    // DTO for partial updates
    public class EmailUpdateDto
    {
        public bool? IsUnread { get; set; }
        public bool? IsStarred { get; set; }
        public string? Folder { get; set; }
        public string? Labels { get; set; }
    }
}
