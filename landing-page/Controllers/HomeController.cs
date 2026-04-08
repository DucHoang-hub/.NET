using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;

namespace FrestLandingPage.Controllers
{
    public class HomeController : Controller
    {
        private readonly ApplicationDbContext _context;

        public HomeController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            // Features from DB
            ViewBag.Features = await _context.Features
                .Where(f => f.IsActive)
                .OrderBy(f => f.SortOrder)
                .ToListAsync();

            // Testimonials from DB
            ViewBag.Testimonials = await _context.Testimonials
                .Where(t => t.IsActive)
                .OrderBy(t => t.SortOrder)
                .ToListAsync();

            // Team Members from Users table (TeamMembers merged into Users)
            ViewBag.TeamMembers = await _context.Users
                .Include(u => u.Role)
                .Where(u => u.IsActive && !u.IsDeleted &&
                    (u.Role!.Name == "Admin" || u.Role!.Name == "Manager" || u.Role!.Name == "Staff"))
                .OrderBy(u => u.Id)
                .Select(u => new
                {
                    u.Id,
                    Name = u.FullName ?? u.Username,
                    Role = u.JobTitle ?? u.Role!.Name,
                    AvatarGradient = "linear-gradient(135deg, #7367f0 0%, #ce9ffc 100%)",
                    AvatarUrl = u.AvatarUrl,
                    Department = u.Department
                })
                .ToListAsync();

            // Pricing Plans (Home page) from DB
            ViewBag.PricingPlans = await _context.PricingPlans
                .Include(p => p.Features.OrderBy(f => f.SortOrder))
                .Where(p => p.IsActive && p.Page == "home")
                .OrderBy(p => p.SortOrder)
                .ToListAsync();

            // Stats from DB
            ViewBag.Stats = await _context.Stats
                .Where(s => s.IsActive)
                .OrderBy(s => s.SortOrder)
                .ToListAsync();

            // FAQs from DB
            ViewBag.FAQs = await _context.FAQs
                .Where(f => f.IsActive && f.Page == "home")
                .OrderBy(f => f.SortOrder)
                .ToListAsync();

            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Contact(string firstName, string lastName, string email, string message)
        {
            // Save contact message to DB
            var contactMessage = new Models.ContactMessage
            {
                Name = $"{firstName} {lastName}".Trim(),
                Email = email,
                Message = message,
                CreatedAt = DateTime.UtcNow
            };

            _context.ContactMessages.Add(contactMessage);
            await _context.SaveChangesAsync();

            TempData["ContactSuccess"] = "Your message has been sent successfully!";
            return RedirectToAction("Index");
        }

        public async Task<IActionResult> Pricing()
        {
            // Pricing Plans (Pricing page) from DB
            ViewBag.PricingPlans = await _context.PricingPlans
                .Include(p => p.Features.OrderBy(f => f.SortOrder))
                .Where(p => p.IsActive && p.Page == "pricing")
                .OrderBy(p => p.SortOrder)
                .ToListAsync();

            // Comparison Features from DB
            var comparisonFeatures = await _context.ComparisonFeatures
                .Where(cf => cf.IsActive)
                .OrderBy(cf => cf.SortOrder)
                .ToListAsync();

            ViewBag.ComparisonFeatures = comparisonFeatures
                .GroupBy(cf => cf.Category)
                .ToList();

            ViewBag.FAQs = await _context.FAQs
                .Where(f => f.IsActive && f.Page == "pricing")
                .OrderBy(f => f.SortOrder)
                .ToListAsync();

            return View();
        }
    }
}
