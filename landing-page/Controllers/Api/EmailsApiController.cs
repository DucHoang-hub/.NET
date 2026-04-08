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
                .Include(e => e.EmailLabels)
                .AsQueryable();

            // Filter by folder (trash = show deleted)
            if (folder == "trash")
            {
                query = _context.Emails
                    .IgnoreQueryFilters()
                    .Include(e => e.Attachments)
                    .Include(e => e.EmailLabels)
                    .Where(e => e.IsDeleted);
            }
            else
            {
                // Normal folders (non-deleted only via global filter)
                if (!string.IsNullOrWhiteSpace(folder))
                    query = query.Where(e => e.Folder == folder);
            }

            // Filter by starred
            if (starred == true)
                query = query.Where(e => e.IsStarred);

            // Filter by label (via EmailLabels junction table)
            if (!string.IsNullOrWhiteSpace(label))
                query = query.Where(e => e.EmailLabels.Any(el => el.Label == label));

            // Search
            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(e =>
                    e.Sender.Contains(search) ||
                    e.Subject.Contains(search) ||
                    e.Preview.Contains(search) ||
                    (e.RecipientName != null && e.RecipientName.Contains(search)) ||
                    (e.RecipientEmail != null && e.RecipientEmail.Contains(search)));

            var emails = await query
                .OrderByDescending(e => e.Date)
                .ToListAsync();

            // Map to response DTO
            var result = emails.Select(e => new
            {
                e.Id,
                sender = e.Sender,
                senderEmail = e.SenderEmail,
                avatar = e.AvatarUrl,
                recipientName = e.RecipientName,
                recipientEmail = e.RecipientEmail,
                ccEmails = e.CcEmails,
                bccEmails = e.BccEmails,
                subject = e.Subject,
                preview = e.Preview,
                body = e.Body,
                time = e.Date.ToString("hh:mm tt"),
                date = e.Date.ToString("MMMM d, yyyy hh:mm tt"),
                unread = e.IsUnread,
                starred = e.IsStarred,
                labels = e.EmailLabels.Select(el => el.Label).ToArray(),
                folder = e.Folder,
                isDeleted = e.IsDeleted,
                attachments = e.Attachments.Select(a => new
                {
                    name = a.FileName,
                    size = a.FileSize,
                    type = a.FileType
                })
            }).ToList();

            return Ok(new { data = result, total = result.Count });
        }

        /// <summary>
        /// GET /api/v1/emails/counts - Get counts for all folders/filters
        /// </summary>
        [HttpGet("counts")]
        public async Task<IActionResult> GetCounts()
        {
            var inboxCount = await _context.Emails.CountAsync(e => e.Folder == "inbox" && e.IsUnread);
            var sentCount = await _context.Emails.CountAsync(e => e.Folder == "sent");
            var draftCount = await _context.Emails.CountAsync(e => e.Folder == "draft");
            var starredCount = await _context.Emails.CountAsync(e => e.IsStarred);
            var spamCount = await _context.Emails.CountAsync(e => e.Folder == "spam");
            var trashCount = await _context.Emails.IgnoreQueryFilters().CountAsync(e => e.IsDeleted);

            // Label counts
            var workCount = await _context.EmailLabels.CountAsync(el => el.Label == "work");
            var companyCount = await _context.EmailLabels.CountAsync(el => el.Label == "company");
            var importantCount = await _context.EmailLabels.CountAsync(el => el.Label == "important");
            var privateCount = await _context.EmailLabels.CountAsync(el => el.Label == "private");

            return Ok(new
            {
                inbox = inboxCount,
                sent = sentCount,
                draft = draftCount,
                starred = starredCount,
                spam = spamCount,
                trash = trashCount,
                labels = new
                {
                    work = workCount,
                    company = companyCount,
                    important = importantCount,
                    @private = privateCount
                }
            });
        }

        /// <summary>
        /// GET /api/v1/emails/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var email = await _context.Emails
                .Include(e => e.Attachments)
                .Include(e => e.EmailLabels)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            return Ok(new
            {
                data = new
                {
                    email.Id,
                    sender = email.Sender,
                    senderEmail = email.SenderEmail,
                    avatar = email.AvatarUrl,
                    recipientName = email.RecipientName,
                    recipientEmail = email.RecipientEmail,
                    ccEmails = email.CcEmails,
                    bccEmails = email.BccEmails,
                    subject = email.Subject,
                    preview = email.Preview,
                    body = email.Body,
                    time = email.Date.ToString("hh:mm tt"),
                    date = email.Date.ToString("MMMM d, yyyy hh:mm tt"),
                    unread = email.IsUnread,
                    starred = email.IsStarred,
                    labels = email.EmailLabels.Select(el => el.Label).ToArray(),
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
        public async Task<IActionResult> Create([FromBody] CreateEmailDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            // Strip HTML for preview
            var plainPreview = System.Text.RegularExpressions.Regex.Replace(dto.Body ?? "", "<.*?>", "");
            if (plainPreview.Length > 200) plainPreview = plainPreview.Substring(0, 200);

            var email = new Email
            {
                UserId = dto.UserId,
                Sender = dto.Sender ?? "Me",
                SenderEmail = dto.SenderEmail ?? "",
                AvatarUrl = dto.AvatarUrl,
                RecipientName = dto.RecipientName,
                RecipientEmail = dto.RecipientEmail,
                CcEmails = dto.CcEmails,
                BccEmails = dto.BccEmails,
                Subject = dto.Subject,
                Preview = dto.Preview ?? plainPreview,
                Body = dto.Body ?? "",
                Date = DateTime.UtcNow,
                Folder = dto.Folder ?? "sent",
                IsUnread = dto.Folder == "inbox",
                IsStarred = false
            };

            _context.Emails.Add(email);
            await _context.SaveChangesAsync();

            // Add labels
            if (dto.Labels != null && dto.Labels.Any())
            {
                foreach (var label in dto.Labels)
                {
                    _context.EmailLabels.Add(new EmailLabel { EmailId = email.Id, Label = label });
                }
                await _context.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetById), new { id = email.Id }, new { data = new { id = email.Id }, message = "Email sent successfully" });
        }

        /// <summary>
        /// PUT /api/v1/emails/{id} - Update email (star, read status, folder, labels)
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] EmailUpdateDto dto)
        {
            var email = await _context.Emails
                .Include(e => e.EmailLabels)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            if (dto.IsUnread.HasValue)
                email.IsUnread = dto.IsUnread.Value;

            if (dto.IsStarred.HasValue)
                email.IsStarred = dto.IsStarred.Value;

            if (dto.Folder != null)
                email.Folder = dto.Folder;

            if (dto.Subject != null)
                email.Subject = dto.Subject;

            if (dto.Body != null)
                email.Body = dto.Body;

            if (dto.Preview != null)
                email.Preview = dto.Preview;

            // Update labels if provided
            if (dto.Labels != null)
            {
                // Remove existing labels
                _context.EmailLabels.RemoveRange(email.EmailLabels);

                // Add new labels
                foreach (var label in dto.Labels)
                {
                    _context.EmailLabels.Add(new EmailLabel { EmailId = email.Id, Label = label });
                }
            }

            email.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return Ok(new { data = email, message = "Email updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/emails/{id} - Soft delete (move to trash)
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var email = await _context.Emails.FirstOrDefaultAsync(e => e.Id == id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            email.IsDeleted = true;
            email.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Email moved to trash" });
        }

        /// <summary>
        /// DELETE /api/v1/emails/{id}/permanent - Permanently delete
        /// </summary>
        [HttpDelete("{id}/permanent")]
        public async Task<IActionResult> PermanentDelete(int id)
        {
            var email = await _context.Emails.IgnoreQueryFilters().FirstOrDefaultAsync(e => e.Id == id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            _context.Emails.Remove(email);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Email permanently deleted" });
        }

        /// <summary>
        /// PATCH /api/v1/emails/{id}/restore - Restore from trash
        /// </summary>
        [HttpPatch("{id}/restore")]
        public async Task<IActionResult> Restore(int id)
        {
            var email = await _context.Emails.IgnoreQueryFilters().FirstOrDefaultAsync(e => e.Id == id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            email.IsDeleted = false;
            email.Folder = "inbox";
            email.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Email restored successfully" });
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
            email.UpdatedAt = DateTime.UtcNow;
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
            email.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { unread = email.IsUnread });
        }

        /// <summary>
        /// PATCH /api/v1/emails/{id}/move - Move email to a different folder
        /// </summary>
        [HttpPatch("{id}/move")]
        public async Task<IActionResult> MoveToFolder(int id, [FromBody] MoveEmailDto dto)
        {
            var email = await _context.Emails.FindAsync(id);
            if (email == null)
                return NotFound(new { error = $"Email with ID {id} not found" });

            email.Folder = dto.Folder;
            email.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { folder = email.Folder, message = $"Email moved to {dto.Folder}" });
        }

        /// <summary>
        /// POST /api/v1/emails/batch-delete - Batch delete emails
        /// </summary>
        [HttpPost("batch-delete")]
        public async Task<IActionResult> BatchDelete([FromBody] BatchEmailDto dto)
        {
            var emails = await _context.Emails
                .Where(e => dto.Ids.Contains(e.Id))
                .ToListAsync();

            foreach (var email in emails)
            {
                email.IsDeleted = true;
                email.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = $"{emails.Count} emails moved to trash", count = emails.Count });
        }

        /// <summary>
        /// POST /api/v1/emails/batch-read - Batch mark as read
        /// </summary>
        [HttpPost("batch-read")]
        public async Task<IActionResult> BatchRead([FromBody] BatchEmailDto dto)
        {
            var emails = await _context.Emails
                .Where(e => dto.Ids.Contains(e.Id))
                .ToListAsync();

            foreach (var email in emails)
            {
                email.IsUnread = false;
                email.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = $"{emails.Count} emails marked as read" });
        }

        /// <summary>
        /// POST /api/v1/emails/batch-move - Batch move emails to folder
        /// </summary>
        [HttpPost("batch-move")]
        public async Task<IActionResult> BatchMove([FromBody] BatchMoveEmailDto dto)
        {
            var emails = await _context.Emails
                .Where(e => dto.Ids.Contains(e.Id))
                .ToListAsync();

            foreach (var email in emails)
            {
                email.Folder = dto.Folder;
                email.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = $"{emails.Count} emails moved to {dto.Folder}" });
        }

        /// <summary>
        /// GET /api/v1/emails/users/search?q=keyword - Search users for compose autocomplete
        /// </summary>
        [HttpGet("users/search")]
        public async Task<IActionResult> SearchUsers([FromQuery] string q = "")
        {
            if (string.IsNullOrWhiteSpace(q) || q.Length < 1)
            {
                // Return first 10 users
                var defaultUsers = await _context.Users
                    .Take(10)
                    .Select(u => new
                    {
                        id = u.Id,
                        name = u.FullName ?? u.Username,
                        email = u.Email,
                        avatar = u.AvatarUrl,
                        department = u.Department
                    })
                    .ToListAsync();

                return Ok(new { data = defaultUsers });
            }

            var users = await _context.Users
                .Where(u =>
                    u.Username.Contains(q) ||
                    u.Email.Contains(q) ||
                    (u.FullName != null && u.FullName.Contains(q)))
                .Take(10)
                .Select(u => new
                {
                    id = u.Id,
                    name = u.FullName ?? u.Username,
                    email = u.Email,
                    avatar = u.AvatarUrl,
                    department = u.Department
                })
                .ToListAsync();

            return Ok(new { data = users });
        }
    }

    // ===== DTOs =====
    public class CreateEmailDto
    {
        public int? UserId { get; set; }
        public string? Sender { get; set; }
        public string? SenderEmail { get; set; }
        public string? AvatarUrl { get; set; }
        public string? RecipientName { get; set; }
        public string? RecipientEmail { get; set; }
        public string? CcEmails { get; set; }
        public string? BccEmails { get; set; }
        public string Subject { get; set; } = string.Empty;
        public string? Preview { get; set; }
        public string? Body { get; set; }
        public string? Folder { get; set; }
        public List<string>? Labels { get; set; }
    }

    public class EmailUpdateDto
    {
        public bool? IsUnread { get; set; }
        public bool? IsStarred { get; set; }
        public string? Folder { get; set; }
        public string? Subject { get; set; }
        public string? Body { get; set; }
        public string? Preview { get; set; }
        public List<string>? Labels { get; set; }
    }

    public class MoveEmailDto
    {
        public string Folder { get; set; } = "inbox";
    }

    public class BatchEmailDto
    {
        public List<int> Ids { get; set; } = new();
    }

    public class BatchMoveEmailDto
    {
        public List<int> Ids { get; set; } = new();
        public string Folder { get; set; } = "inbox";
    }
}
