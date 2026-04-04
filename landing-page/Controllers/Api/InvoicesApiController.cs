using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/invoices")]
    [ApiController]
    public class InvoicesApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public InvoicesApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/invoices?page=1&pageSize=10&status=paid&search=keyword&sortBy=id&sortDir=desc
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? status = null,
            [FromQuery] string? search = null,
            [FromQuery] string sortBy = "id",
            [FromQuery] string sortDir = "desc")
        {
            var query = _context.Invoices.AsQueryable();

            // Filters
            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(i => i.Status == status);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(i =>
                    i.Client.Contains(search) ||
                    i.Id.ToString().Contains(search) ||
                    i.Role.Contains(search));

            // Sorting
            query = sortBy.ToLower() switch
            {
                "client" => sortDir == "asc" ? query.OrderBy(i => i.Client) : query.OrderByDescending(i => i.Client),
                "total" => sortDir == "asc" ? query.OrderBy(i => i.Total) : query.OrderByDescending(i => i.Total),
                "date" or "issueddate" => sortDir == "asc" ? query.OrderBy(i => i.IssuedDate) : query.OrderByDescending(i => i.IssuedDate),
                "balance" => sortDir == "asc" ? query.OrderBy(i => i.Balance) : query.OrderByDescending(i => i.Balance),
                "status" => sortDir == "asc" ? query.OrderBy(i => i.Status) : query.OrderByDescending(i => i.Status),
                _ => sortDir == "asc" ? query.OrderBy(i => i.Id) : query.OrderByDescending(i => i.Id),
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Map to response format
            var result = items.Select(i => new
            {
                id = i.Id,
                status = i.Status,
                client = i.Client,
                role = i.Role,
                avatar = i.Avatar,
                avatarBg = i.AvatarBg,
                total = i.Total,
                issuedDate = i.IssuedDate.ToString("dd MMM yyyy"),
                balance = i.Balance,
                balanceStatus = i.BalanceStatus
            });

            return Ok(new
            {
                data = result,
                pagination = new
                {
                    currentPage = page,
                    pageSize,
                    totalCount,
                    totalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
                }
            });
        }

        /// <summary>
        /// GET /api/v1/invoices/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            return Ok(new { data = invoice });
        }

        /// <summary>
        /// POST /api/v1/invoices
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Invoice invoice)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            invoice.CreatedAt = DateTime.UtcNow;
            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, new { data = invoice });
        }

        /// <summary>
        /// PUT /api/v1/invoices/{id}
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Invoice invoice)
        {
            var existing = await _context.Invoices.FindAsync(id);
            if (existing == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            existing.Status = invoice.Status;
            existing.Client = invoice.Client;
            existing.Role = invoice.Role;
            existing.Avatar = invoice.Avatar;
            existing.AvatarBg = invoice.AvatarBg;
            existing.Total = invoice.Total;
            existing.IssuedDate = invoice.IssuedDate;
            existing.Balance = invoice.Balance;
            existing.BalanceStatus = invoice.BalanceStatus;

            await _context.SaveChangesAsync();
            return Ok(new { data = existing, message = "Invoice updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/invoices/{id}
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            _context.Invoices.Remove(invoice);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Invoice deleted successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/invoices - Batch delete
        /// </summary>
        [HttpDelete]
        public async Task<IActionResult> BatchDelete([FromBody] List<int> ids)
        {
            var invoices = await _context.Invoices
                .Where(i => ids.Contains(i.Id))
                .ToListAsync();

            if (!invoices.Any())
                return NotFound(new { error = "No matching invoices found" });

            _context.Invoices.RemoveRange(invoices);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Deleted {invoices.Count} invoice(s) successfully" });
        }

        /// <summary>
        /// GET /api/v1/invoices/summary - Summary stats for dashboard cards
        /// </summary>
        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var all = await _context.Invoices.ToListAsync();

            return Ok(new
            {
                totalInvoices = all.Count,
                paidCount = all.Count(i => i.BalanceStatus == "paid"),
                unpaidCount = all.Count(i => i.BalanceStatus == "unpaid"),
                totalAmount = all.Sum(i => i.Total),
                totalPaid = all.Where(i => i.BalanceStatus == "paid").Sum(i => i.Total),
                totalUnpaid = all.Where(i => i.BalanceStatus == "unpaid").Sum(i => i.Balance)
            });
        }
    }
}
