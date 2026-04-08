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
        private readonly IWebHostEnvironment _env;

        public ProductsApiController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        /// <summary>
        /// GET /api/v1/products?page=1&pageSize=10&categoryId=1&status=Publish&search=velvet&sortBy=price&sortDir=desc
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] int? categoryId = null,
            [FromQuery] string? status = null,
            [FromQuery] string? search = null,
            [FromQuery] string sortBy = "createdAt",
            [FromQuery] string sortDir = "desc")
        {
            var query = _context.Products
                .Include(p => p.Category)
                .AsQueryable();

            // Filters
            if (categoryId.HasValue)
                query = query.Where(p => p.CategoryId == categoryId.Value);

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
                "code" => sortDir == "asc" ? query.OrderBy(p => p.Code) : query.OrderByDescending(p => p.Code),
                "price" => sortDir == "asc" ? query.OrderBy(p => p.Price) : query.OrderByDescending(p => p.Price),
                "stock" => sortDir == "asc" ? query.OrderBy(p => p.Stock) : query.OrderByDescending(p => p.Stock),
                "sku" => sortDir == "asc" ? query.OrderBy(p => p.SKU) : query.OrderByDescending(p => p.SKU),
                "qty" => sortDir == "asc" ? query.OrderBy(p => p.Qty) : query.OrderByDescending(p => p.Qty),
                "category" => sortDir == "asc" ? query.OrderBy(p => p.Category != null ? p.Category.Name : "") : query.OrderByDescending(p => p.Category != null ? p.Category.Name : ""),
                "status" => sortDir == "asc" ? query.OrderBy(p => p.Status) : query.OrderByDescending(p => p.Status),
                "rating" => sortDir == "asc" ? query.OrderBy(p => p.Rating) : query.OrderByDescending(p => p.Rating),
                _ => sortDir == "asc" ? query.OrderBy(p => p.CreatedAt) : query.OrderByDescending(p => p.CreatedAt),
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var result = items.Select(p => new
            {
                p.Id,
                p.Code,
                p.Name,
                p.Description,
                category = p.Category?.Name ?? "Uncategorized",
                categoryId = p.CategoryId,
                p.Image,
                p.Price,
                p.Stock,
                p.SKU,
                p.Qty,
                p.Status,
                p.Material,
                p.Dimensions,
                p.Color,
                p.Rating,
                createdAt = p.CreatedAt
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
        /// GET /api/v1/products/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            return Ok(new { data = product });
        }

        /// <summary>
        /// POST /api/v1/products
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            try
            {
                var product = new Product
                {
                    Code = dto.Code,
                    Name = dto.Name,
                    Description = dto.Description ?? "",
                    CategoryId = dto.CategoryId,
                    Image = dto.Image ?? "",
                    Price = dto.Price,
                    Stock = dto.Stock,
                    SKU = dto.SKU ?? "",
                    Qty = dto.Qty,
                    Status = dto.Status ?? "Publish",
                    Material = dto.Material ?? "",
                    Dimensions = dto.Dimensions ?? "",
                    Color = dto.Color ?? "",
                    Rating = dto.Rating,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetById), new { id = product.Id }, new
                {
                    data = new
                    {
                        product.Id,
                        product.Code,
                        product.Name,
                        product.Description,
                        product.CategoryId,
                        product.Image,
                        product.Price,
                        product.Stock,
                        product.SKU,
                        product.Qty,
                        product.Status,
                        product.Material,
                        product.Dimensions,
                        product.Color,
                        product.Rating,
                        product.CreatedAt
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to create product", message = ex.InnerException?.Message ?? ex.Message });
            }
        }

        /// <summary>
        /// PUT /api/v1/products/{id}
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateProductDto dto)
        {
            var existing = await _context.Products.FindAsync(id);
            if (existing == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            existing.Code = dto.Code;
            existing.Name = dto.Name;
            existing.Description = dto.Description ?? existing.Description;
            existing.CategoryId = dto.CategoryId;
            existing.Image = dto.Image ?? existing.Image;
            existing.Price = dto.Price;
            existing.Stock = dto.Stock;
            existing.SKU = dto.SKU ?? existing.SKU;
            existing.Qty = dto.Qty;
            existing.Status = dto.Status ?? existing.Status;
            existing.Material = dto.Material ?? existing.Material;
            existing.Dimensions = dto.Dimensions ?? existing.Dimensions;
            existing.Color = dto.Color ?? existing.Color;
            existing.Rating = dto.Rating;
            existing.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { data = existing, message = "Product updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/products/{id} - Soft delete
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products.IgnoreQueryFilters().FirstOrDefaultAsync(p => p.Id == id);
            if (product == null)
                return NotFound(new { error = $"Product with ID {id} not found" });

            product.IsDeleted = true;
            product.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Product deleted successfully" });
        }

        /// <summary>
        /// GET /api/v1/products/categories - Get all categories
        /// </summary>
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .Where(c => c.IsActive)
                .OrderBy(c => c.SortOrder)
                .Select(c => new { c.Id, c.Name, c.Description, productCount = c.Products.Count() })
                .ToListAsync();

            return Ok(new { data = categories });
        }

        /// <summary>
        /// POST /api/v1/products/upload-image
        /// Upload a product image file to wwwroot/images/products/
        /// </summary>
        [HttpPost("upload-image")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { error = "No file provided" });

            // Validate file type
            var allowedTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml" };
            if (!allowedTypes.Contains(file.ContentType.ToLower()))
                return BadRequest(new { error = "Invalid file type. Allowed: JPG, PNG, GIF, WebP, SVG" });

            // Validate file size (max 5MB)
            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new { error = "File too large. Max 5MB allowed" });

            // Generate unique filename
            var ext = Path.GetExtension(file.FileName).ToLower();
            var fileName = $"product_{DateTime.Now:yyyyMMdd_HHmmss}_{Guid.NewGuid().ToString("N")[..8]}{ext}";

            // Ensure directory exists
            var uploadsDir = Path.Combine(_env.WebRootPath, "images", "products");
            Directory.CreateDirectory(uploadsDir);

            var filePath = Path.Combine(uploadsDir, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var imageUrl = $"/images/products/{fileName}";

            return Ok(new { url = imageUrl, fileName = fileName, size = file.Length });
        }
    }

    // DTO
    public class CreateProductDto
    {
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int? CategoryId { get; set; }
        public string? Image { get; set; }
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? SKU { get; set; }
        public int Qty { get; set; }
        public string? Status { get; set; }
        public string? Material { get; set; }
        public string? Dimensions { get; set; }
        public string? Color { get; set; }
        public double Rating { get; set; }
    }
}
