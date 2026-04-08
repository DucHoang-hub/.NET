using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/landing")]
    [ApiController]
    public class LandingApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LandingApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/landing/features
        /// </summary>
        [HttpGet("features")]
        public async Task<IActionResult> GetFeatures()
        {
            var features = await _context.Features
                .Where(f => f.IsActive)
                .OrderBy(f => f.SortOrder)
                .Select(f => new { f.Id, f.Icon, f.Color, f.Title, f.Description })
                .ToListAsync();

            return Ok(new { data = features });
        }

        /// <summary>
        /// GET /api/v1/landing/testimonials
        /// </summary>
        [HttpGet("testimonials")]
        public async Task<IActionResult> GetTestimonials()
        {
            var testimonials = await _context.Testimonials
                .Where(t => t.IsActive)
                .OrderBy(t => t.SortOrder)
                .Select(t => new { t.Id, t.Text, t.Name, t.Role, t.Initials, t.AvatarGradient })
                .ToListAsync();

            return Ok(new { data = testimonials });
        }

        /// <summary>
        /// GET /api/v1/landing/team — Now queries Users with Staff/Manager roles (TeamMembers merged)
        /// </summary>
        [HttpGet("team")]
        public async Task<IActionResult> GetTeamMembers()
        {
            var members = await _context.Users
                .Include(u => u.Role)
                .Where(u => u.IsActive && !u.IsDeleted &&
                    (u.Role!.Name == "Admin" || u.Role!.Name == "Manager" || u.Role!.Name == "Staff"))
                .OrderBy(u => u.Id)
                .Select(u => new
                {
                    u.Id,
                    name = u.FullName ?? u.Username,
                    role = u.JobTitle ?? u.Role!.Name,
                    avatarGradient = "linear-gradient(135deg, #7367f0 0%, #ce9ffc 100%)",
                    avatarUrl = u.AvatarUrl,
                    department = u.Department
                })
                .ToListAsync();

            return Ok(new { data = members });
        }

        /// <summary>
        /// GET /api/v1/landing/pricing?page=home
        /// </summary>
        [HttpGet("pricing")]
        public async Task<IActionResult> GetPricingPlans([FromQuery] string page = "home")
        {
            var plans = await _context.PricingPlans
                .Include(p => p.Features.OrderBy(f => f.SortOrder))
                .Where(p => p.IsActive && p.Page == page)
                .OrderBy(p => p.SortOrder)
                .ToListAsync();

            var result = plans.Select(p => new
            {
                p.Id,
                p.Name,
                p.Tagline,
                p.Icon,
                monthlyPrice = p.MonthlyPrice,
                annualPrice = p.AnnualPrice,
                isPopular = p.IsPopular,
                buttonStyle = p.ButtonStyle,
                badge = p.Badge,
                description = p.Description,
                features = p.Features.Select(f => new { f.Text, isIncluded = f.IsIncluded })
            });

            return Ok(new { data = result });
        }

        /// <summary>
        /// GET /api/v1/landing/faqs?page=home
        /// </summary>
        [HttpGet("faqs")]
        public async Task<IActionResult> GetFAQs([FromQuery] string page = "home")
        {
            var faqs = await _context.FAQs
                .Where(f => f.IsActive && f.Page == page)
                .OrderBy(f => f.SortOrder)
                .Select(f => new { f.Id, f.Question, f.Answer })
                .ToListAsync();

            return Ok(new { data = faqs });
        }

        /// <summary>
        /// GET /api/v1/landing/stats
        /// </summary>
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = await _context.Stats
                .Where(s => s.IsActive)
                .OrderBy(s => s.SortOrder)
                .Select(s => new { s.Id, s.Icon, s.Value, s.Suffix, s.Label })
                .ToListAsync();

            return Ok(new { data = stats });
        }
    }
}
