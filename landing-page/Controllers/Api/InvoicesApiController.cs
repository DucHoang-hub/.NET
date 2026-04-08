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
            var query = _context.Invoices
                .Include(i => i.Customer)
                .Include(i => i.Order)
                .AsQueryable();

            // Filters
            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(i => i.Status == status);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(i =>
                    i.Customer.FullName!.Contains(search) ||
                    i.InvoiceNumber.Contains(search) ||
                    i.Id.ToString().Contains(search));

            // Sorting
            query = sortBy.ToLower() switch
            {
                "client" => sortDir == "asc" ? query.OrderBy(i => i.Customer.FullName) : query.OrderByDescending(i => i.Customer.FullName),
                "total" => sortDir == "asc" ? query.OrderBy(i => i.Total) : query.OrderByDescending(i => i.Total),
                "date" or "issueddate" => sortDir == "asc" ? query.OrderBy(i => i.IssuedDate) : query.OrderByDescending(i => i.IssuedDate),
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
                invoiceNumber = i.InvoiceNumber,
                status = i.Status,
                client = i.Customer.FullName ?? i.Customer.Username,
                avatar = !string.IsNullOrEmpty(i.Customer.AvatarUrl)
                    ? i.Customer.AvatarUrl
                    : GetInitials(i.Customer.FullName ?? i.Customer.Username),
                avatarBg = "bg-primary",
                total = i.Total,
                issuedDate = i.IssuedDate.ToString("dd MMM yyyy"),
                dueDate = i.DueDate?.ToString("dd MMM yyyy"),
                balance = i.Balance,
                balanceStatus = i.BalanceStatus,
                paidAmount = i.PaidAmount,
                orderId = i.OrderId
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
            var invoice = await _context.Invoices
                .Include(i => i.Customer)
                .Include(i => i.Order)
                .Include(i => i.InvoiceItems)
                    .ThenInclude(ii => ii.Product)
                .Include(i => i.CreatedByUser)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (invoice == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            return Ok(new
            {
                data = new
                {
                    id = invoice.Id,
                    invoiceNumber = invoice.InvoiceNumber,
                    status = invoice.Status,
                    client = invoice.Customer.FullName ?? invoice.Customer.Username,
                    clientEmail = invoice.Customer.Email,
                    clientPhone = invoice.Customer.Phone,
                    total = invoice.Total,
                    paidAmount = invoice.PaidAmount,
                    balance = invoice.Balance,
                    balanceStatus = invoice.BalanceStatus,
                    issuedDate = invoice.IssuedDate.ToString("dd MMM yyyy"),
                    dueDate = invoice.DueDate?.ToString("dd MMM yyyy"),
                    notes = invoice.Notes,
                    createdBy = invoice.CreatedByUser.FullName,
                    items = invoice.InvoiceItems.Select(ii => new
                    {
                        id = ii.Id,
                        description = ii.Description,
                        productName = ii.Product?.Name,
                        quantity = ii.Quantity,
                        unitPrice = ii.UnitPrice,
                        totalPrice = ii.TotalPrice
                    })
                }
            });
        }

        /// <summary>
        /// POST /api/v1/invoices
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
        {
            // Validate customer exists
            var customer = await _context.Users.FindAsync(dto.CustomerId);
            if (customer == null)
                return BadRequest(new { error = "Customer not found" });

            // Generate invoice number
            var lastInvoice = await _context.Invoices.OrderByDescending(i => i.Id).FirstOrDefaultAsync();
            var nextNum = (lastInvoice?.Id ?? 0) + 1;

            var invoice = new Invoice
            {
                InvoiceNumber = $"INV-{nextNum:D4}",
                CustomerId = dto.CustomerId,
                OrderId = dto.OrderId,
                CreatedByUserId = dto.CreatedByUserId > 0 ? dto.CreatedByUserId : 1, // default to admin
                Status = dto.Status ?? "draft",
                Total = dto.Total,
                PaidAmount = dto.PaidAmount,
                IssuedDate = dto.IssuedDate ?? DateTime.UtcNow,
                DueDate = dto.DueDate,
                Notes = dto.Notes
            };

            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, new { data = invoice });
        }

        /// <summary>
        /// PUT /api/v1/invoices/{id}
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateInvoiceDto dto)
        {
            var existing = await _context.Invoices.FindAsync(id);
            if (existing == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            existing.Status = dto.Status ?? existing.Status;
            existing.Total = dto.Total ?? existing.Total;
            existing.PaidAmount = dto.PaidAmount ?? existing.PaidAmount;
            existing.DueDate = dto.DueDate ?? existing.DueDate;
            existing.Notes = dto.Notes ?? existing.Notes;
            existing.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { data = existing, message = "Invoice updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/invoices/{id} - Soft delete
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var invoice = await _context.Invoices.IgnoreQueryFilters().FirstOrDefaultAsync(i => i.Id == id);
            if (invoice == null)
                return NotFound(new { error = $"Invoice #{id} not found" });

            invoice.IsDeleted = true;
            invoice.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Invoice deleted successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/invoices - Batch soft delete
        /// </summary>
        [HttpDelete]
        public async Task<IActionResult> BatchDelete([FromBody] List<int> ids)
        {
            var invoices = await _context.Invoices
                .IgnoreQueryFilters()
                .Where(i => ids.Contains(i.Id))
                .ToListAsync();

            if (!invoices.Any())
                return NotFound(new { error = "No matching invoices found" });

            foreach (var inv in invoices)
            {
                inv.IsDeleted = true;
                inv.UpdatedAt = DateTime.UtcNow;
            }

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

        private static string GetInitials(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) return "?";
            var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length >= 2)
                return $"{parts[0][0]}{parts[^1][0]}".ToUpper();
            return name[..Math.Min(2, name.Length)].ToUpper();
        }
    }

    // DTOs
    public class CreateInvoiceDto
    {
        public int CustomerId { get; set; }
        public int? OrderId { get; set; }
        public int CreatedByUserId { get; set; }
        public string? Status { get; set; }
        public decimal Total { get; set; }
        public decimal PaidAmount { get; set; }
        public DateTime? IssuedDate { get; set; }
        public DateTime? DueDate { get; set; }
        public string? Notes { get; set; }
    }

    public class UpdateInvoiceDto
    {
        public string? Status { get; set; }
        public decimal? Total { get; set; }
        public decimal? PaidAmount { get; set; }
        public DateTime? DueDate { get; set; }
        public string? Notes { get; set; }
    }
}
