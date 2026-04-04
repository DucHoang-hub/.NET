using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/products")]
    [ApiController]
    public class ProductsApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductsApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/products?page=1&pageSize=10&category=Sofa&status=Publish&search=velvet&sortBy=price&sortDir=desc
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? category = null,
            [FromQuery] string? status = null,
            [FromQuery] string? search = null,
            [FromQuery] string sortBy = "createdDate",
            [FromQuery] string sortDir = "desc")
        {
            var query = _context.Products.AsQueryable();

            // Filters
            if (!string.IsNullOrWhiteSpace(category))
                query = query.Where(p => p.Category == category);

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(p => p.Status == status);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(p =>
                    p.Name.Contains(search) ||
                    p.Description.Contains(search) ||
                    p.Code.Contains(search));

            // Sorting
            query = sortBy.ToLower() switch
            {
                "name" => sortDir == "asc" ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name),
                "price" => sortDir == "asc" ? query.OrderBy(p => p.Price) : query.OrderByDescending(p => p.Price),
                "stock" => sortDir == "asc" ? query.OrderBy(p => p.Stock) : query.OrderByDescending(p => p.Stock),
                "rating" => sortDir == "asc" ? query.OrderBy(p => p.Rating) : query.OrderByDescending(p => p.Rating),
                _ => sortDir == "asc" ? query.OrderBy(p => p.CreatedDate) : query.OrderByDescending(p => p.CreatedDate),
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new
            {
                data = items,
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
        /// GET /api/v1/products/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            return Ok(new { data = product });
        }

        /// <summary>
        /// POST /api/v1/products
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Product product)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            product.CreatedDate = DateTime.UtcNow;
            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = product.Id }, new { data = product });
        }

        /// <summary>
        /// PUT /api/v1/products/{id}
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Product product)
        {
            if (id != product.Id)
                return BadRequest(new { error = "ID mismatch" });

            var existing = await _context.Products.FindAsync(id);
            if (existing == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            existing.Code = product.Code;
            existing.Name = product.Name;
            existing.Description = product.Description;
            existing.Category = product.Category;
            existing.Image = product.Image;
            existing.Price = product.Price;
            existing.Stock = product.Stock;
            existing.SKU = product.SKU;
            existing.Qty = product.Qty;
            existing.Status = product.Status;
            existing.Material = product.Material;
            existing.Dimensions = product.Dimensions;
            existing.Color = product.Color;
            existing.Rating = product.Rating;

            await _context.SaveChangesAsync();
            return Ok(new { data = existing, message = "Product updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/products/{id}
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Product deleted successfully" });
        }

        /// <summary>
        /// GET /api/v1/products/categories - Get distinct categories
        /// </summary>
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Products
                .Select(p => p.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToListAsync();

            return Ok(new { data = categories });
        }
    }
}
