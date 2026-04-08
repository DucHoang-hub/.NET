using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/calendar")]
    [ApiController]
    public class CalendarApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CalendarApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/calendar/events?start=2026-04-01&end=2026-04-30&label=business
        /// </summary>
        [HttpGet("events")]
        public async Task<IActionResult> GetEvents(
            [FromQuery] DateTime? start = null,
            [FromQuery] DateTime? end = null,
            [FromQuery] string? label = null)
        {
            var query = _context.CalendarEvents.AsQueryable();

            if (start.HasValue)
                query = query.Where(e => e.EndDate >= start.Value);

            if (end.HasValue)
                query = query.Where(e => e.StartDate <= end.Value);

            if (!string.IsNullOrWhiteSpace(label))
                query = query.Where(e => e.Label == label);

            var events = await query.OrderBy(e => e.StartDate).ToListAsync();

            var result = events.Select(e => new
            {
                id = e.Id,
                title = e.Title,
                start = e.StartDate.ToString("o"),
                end = e.EndDate.ToString("o"),
                label = e.Label,
                allDay = e.AllDay,
                url = e.Url ?? "",
                location = e.Location ?? "",
                description = e.Description ?? ""
            });

            return Ok(new { data = result });
        }

        /// <summary>
        /// GET /api/v1/calendar/events/{id}
        /// </summary>
        [HttpGet("events/{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ev = await _context.CalendarEvents.FindAsync(id);
            if (ev == null) return NotFound(new { error = "Event not found" });

            return Ok(new
            {
                data = new
                {
                    id = ev.Id,
                    title = ev.Title,
                    start = ev.StartDate.ToString("o"),
                    end = ev.EndDate.ToString("o"),
                    label = ev.Label,
                    allDay = ev.AllDay,
                    url = ev.Url ?? "",
                    location = ev.Location ?? "",
                    description = ev.Description ?? ""
                }
            });
        }

        /// <summary>
        /// POST /api/v1/calendar/events
        /// </summary>
        [HttpPost("events")]
        public async Task<IActionResult> Create([FromBody] CalendarEventDto dto)
        {
            var ev = new CalendarEvent
            {
                UserId = dto.UserId,
                Title = dto.Title,
                StartDate = dto.Start,
                EndDate = dto.End,
                Label = dto.Label ?? "personal",
                AllDay = dto.AllDay,
                Url = dto.Url,
                Location = dto.Location,
                Description = dto.Description
            };

            _context.CalendarEvents.Add(ev);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                data = new
                {
                    id = ev.Id,
                    title = ev.Title,
                    start = ev.StartDate.ToString("o"),
                    end = ev.EndDate.ToString("o"),
                    label = ev.Label,
                    allDay = ev.AllDay,
                    url = ev.Url ?? "",
                    location = ev.Location ?? "",
                    description = ev.Description ?? ""
                }
            });
        }

        /// <summary>
        /// PUT /api/v1/calendar/events/{id}
        /// </summary>
        [HttpPut("events/{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CalendarEventDto dto)
        {
            var ev = await _context.CalendarEvents.FindAsync(id);
            if (ev == null) return NotFound(new { error = "Event not found" });

            ev.Title = dto.Title;
            ev.StartDate = dto.Start;
            ev.EndDate = dto.End;
            ev.Label = dto.Label ?? ev.Label;
            ev.AllDay = dto.AllDay;
            ev.Url = dto.Url;
            ev.Location = dto.Location;
            ev.Description = dto.Description;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Event updated", data = new { id = ev.Id } });
        }

        /// <summary>
        /// DELETE /api/v1/calendar/events/{id}
        /// </summary>
        [HttpDelete("events/{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var ev = await _context.CalendarEvents.FindAsync(id);
            if (ev == null) return NotFound(new { error = "Event not found" });

            _context.CalendarEvents.Remove(ev);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Event deleted" });
        }
    }

    // ===== DTO =====
    public class CalendarEventDto
    {
        public int? UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public DateTime Start { get; set; }
        public DateTime End { get; set; }
        public string? Label { get; set; }
        public bool AllDay { get; set; }
        public string? Url { get; set; }
        public string? Location { get; set; }
        public string? Description { get; set; }
    }
}
