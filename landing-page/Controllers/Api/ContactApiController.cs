using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/contact")]
    [ApiController]
    public class ContactApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ContactApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// POST /api/v1/contact - Submit a contact message
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] ContactMessage message)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            message.CreatedAt = DateTime.UtcNow;
            message.IsRead = false;
            _context.ContactMessages.Add(message);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Your message has been sent successfully!", id = message.Id });
        }

        /// <summary>
        /// GET /api/v1/contact - List all contact messages
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool? isRead = null)
        {
            var query = _context.ContactMessages.AsQueryable();

            if (isRead.HasValue)
                query = query.Where(m => m.IsRead == isRead.Value);

            var messages = await query
                .OrderByDescending(m => m.CreatedAt)
                .ToListAsync();

            return Ok(new { data = messages, total = messages.Count });
        }

        /// <summary>
        /// PATCH /api/v1/contact/{id}/read - Mark as read
        /// </summary>
        [HttpPatch("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var message = await _context.ContactMessages.FindAsync(id);
            if (message == null)
                return NotFound(new { error = "Message not found" });

            message.IsRead = true;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Marked as read" });
        }

        /// <summary>
        /// DELETE /api/v1/contact/{id}
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var message = await _context.ContactMessages.FindAsync(id);
            if (message == null)
                return NotFound(new { error = "Message not found" });

            _context.ContactMessages.Remove(message);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Message deleted successfully" });
        }
    }
}
