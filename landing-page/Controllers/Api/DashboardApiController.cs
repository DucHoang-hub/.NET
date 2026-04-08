using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/dashboard")]
    [ApiController]
    public class DashboardApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/dashboard/stats — Aggregated stats from real data
        /// </summary>
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            // Product stats
            var totalProducts = await _context.Products.CountAsync();
            var publishedProducts = await _context.Products.CountAsync(p => p.Status == "Publish");

            // Order stats
            var totalOrders = await _context.Orders.CountAsync();
            var totalRevenue = await _context.Orders.SumAsync(o => (decimal?)o.TotalAmount) ?? 0;

            // Invoice stats
            var totalInvoices = await _context.Invoices.CountAsync();
            var invoices = await _context.Invoices.ToListAsync();
            var paidInvoices = invoices.Count(i => i.BalanceStatus == "paid");
            var unpaidAmount = invoices.Where(i => i.BalanceStatus == "unpaid").Sum(i => i.Balance);

            // Email stats
            var totalEmails = await _context.Emails.CountAsync();
            var unreadEmails = await _context.Emails.CountAsync(e => e.IsUnread);

            // User stats
            var totalUsers = await _context.Users.CountAsync();

            return Ok(new
            {
                products = new
                {
                    total = totalProducts,
                    published = publishedProducts,
                    growth = totalProducts > 0 ? Math.Round((double)publishedProducts / totalProducts * 100, 1) : 0
                },
                orders = new
                {
                    total = totalOrders,
                    revenue = totalRevenue
                },
                invoices = new
                {
                    total = totalInvoices,
                    paid = paidInvoices,
                    unpaidAmount = unpaidAmount
                },
                emails = new
                {
                    total = totalEmails,
                    unread = unreadEmails
                },
                users = new
                {
                    total = totalUsers
                }
            });
        }

        /// <summary>
        /// GET /api/v1/dashboard/chart-data — Monthly revenue data for chart
        /// </summary>
        [HttpGet("chart-data")]
        public async Task<IActionResult> GetChartData()
        {
            var now = DateTime.UtcNow;
            var startOfYear = new DateTime(now.Year, 1, 1);

            // Invoices by month for current year
            var invoices = await _context.Invoices
                .Where(i => i.IssuedDate >= startOfYear)
                .ToListAsync();

            var monthlyData = Enumerable.Range(1, 12).Select(month =>
            {
                var monthInvoices = invoices.Where(i => i.IssuedDate.Month == month);
                return new
                {
                    month = month,
                    total = monthInvoices.Sum(i => i.Total),
                    paid = monthInvoices.Where(i => i.BalanceStatus == "paid").Sum(i => i.Total),
                    count = monthInvoices.Count()
                };
            }).ToList();

            // Products by category (using Category table)
            var categoryData = await _context.Products
                .Include(p => p.Category)
                .GroupBy(p => p.Category!.Name ?? "Uncategorized")
                .Select(g => new { category = g.Key, count = g.Count(), totalQty = g.Sum(p => p.Qty) })
                .ToListAsync();

            return Ok(new
            {
                monthlyRevenue = monthlyData,
                categoryBreakdown = categoryData,
                months = new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" }
            });
        }
    }
}
