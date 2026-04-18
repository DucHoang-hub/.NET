using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;
using System.Security.Claims;

namespace FrestLandingPage.Controllers
{
    // [Authorize] // Bỏ comment khi đã cấu hình auth cho luồng MVC.
    public class ShopController : Controller
    {
        private readonly ApplicationDbContext _context;

        public ShopController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim != null && int.TryParse(userIdClaim.Value, out var userId))
            {
                return userId;
            }

            return null;
        }

        public async Task<IActionResult> Index()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .ToListAsync();

            var userId = GetCurrentUserId();
            if (userId.HasValue)
            {
                ViewBag.WishlistIds = await _context.WishlistItems
                    .Where(w => w.UserId == userId.Value)
                    .Select(w => w.ProductId)
                    .ToListAsync();
            }
            else
            {
                ViewBag.WishlistIds = new List<int>();
            }

            return View(products);
        }

        public IActionResult ProductList()
        {
            return View();
        }

        public IActionResult AddProduct()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> AddToWishlistAPI(int id)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { success = false, message = "Please login first" });
            }

            var existing = await _context.WishlistItems
                .FirstOrDefaultAsync(w => w.UserId == userId.Value && w.ProductId == id);

            if (existing != null)
            {
                _context.WishlistItems.Remove(existing);
                await _context.SaveChangesAsync();
                return Json(new { success = true, action = "removed", message = "Removed from wishlist" });
            }

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return Json(new { success = false, message = "Product not found" });
            }

            _context.WishlistItems.Add(new WishlistItem
            {
                UserId = userId.Value,
                ProductId = id
            });
            await _context.SaveChangesAsync();

            return Json(new { success = true, action = "added", message = "Added to wishlist" });
        }

        [HttpPost]
        public async Task<IActionResult> RemoveFromWishlistAPI(int id)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { success = false, message = "Please login first" });
            }

            var existing = await _context.WishlistItems
                .FirstOrDefaultAsync(w => w.UserId == userId.Value && w.ProductId == id);

            if (existing != null)
            {
                _context.WishlistItems.Remove(existing);
                await _context.SaveChangesAsync();
                return Json(new { success = true, message = "Removed from wishlist" });
            }

            return Json(new { success = false, message = "Item not found" });
        }

        public async Task<IActionResult> Wishlist()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var wishlistProducts = await _context.WishlistItems
                .Where(w => w.UserId == userId.Value)
                .Include(w => w.Product)
                .Select(w => w.Product!)
                .ToListAsync();

            return View(wishlistProducts);
        }

        public async Task<IActionResult> AddToCart(int id, int quantity = 1)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            if (quantity < 1)
            {
                quantity = 1;
            }

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == userId.Value && c.ProductId == id);

            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                _context.CartItems.Add(new CartItem
                {
                    UserId = userId.Value,
                    ProductId = id,
                    ProductName = product.Name,
                    Price = product.Price,
                    Image = product.Image,
                    Quantity = quantity
                });
            }

            await _context.SaveChangesAsync();
            return RedirectToAction("Cart");
        }

        [HttpPost]
        public async Task<IActionResult> AddToCartAPI(int id, int quantity = 1)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { success = false, message = "Please login first" });
            }

            if (quantity < 1)
            {
                return Json(new { success = false, message = "Quantity must be at least 1" });
            }

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return Json(new { success = false, message = "Product not found" });
            }

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == userId.Value && c.ProductId == id);

            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                _context.CartItems.Add(new CartItem
                {
                    UserId = userId.Value,
                    ProductId = id,
                    ProductName = product.Name,
                    Price = product.Price,
                    Image = product.Image,
                    Quantity = quantity
                });
            }

            await _context.SaveChangesAsync();
            return Json(new { success = true, message = "Added to cart" });
        }

        public async Task<IActionResult> Cart()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var cartItems = await _context.CartItems
                .Where(c => c.UserId == userId.Value)
                .OrderByDescending(c => c.Id)
                .ToListAsync();

            return View(cartItems);
        }

        public async Task<IActionResult> CheckOut()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var cartItems = await _context.CartItems
                .Where(c => c.UserId == userId.Value)
                .OrderByDescending(c => c.Id)
                .ToListAsync();

            return View(cartItems);
        }

        [HttpPost]
        public async Task<IActionResult> ProcessOrder([FromBody] OrderViewModel model)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { success = false, message = "Vui lòng đăng nhập" });
            }

            if (!ModelState.IsValid)
            {
                return Json(new { success = false, message = "Dữ liệu không hợp lệ" });
            }

            var cartItems = await _context.CartItems
                .Where(c => c.UserId == userId.Value)
                .Include(c => c.Product)
                .ToListAsync();

            if (!cartItems.Any())
            {
                return Json(new { success = false, message = "Giỏ hàng trống" });
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var order = new Order
                {
                    CustomerId = userId.Value,
                    OrderDate = DateTime.UtcNow,
                    TotalAmount = cartItems.Sum(c => c.Price * c.Quantity),
                    Status = "Pending",
                    Notes = $"Phone: {model.Phone}, Address: {model.Address}",
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = userId.Value
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                var orderItems = cartItems.Select(cartItem => new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = cartItem.ProductId,
                    Price = cartItem.Price > 0 ? cartItem.Price : (cartItem.Product?.Price ?? 0m),
                    Quantity = cartItem.Quantity
                });

                _context.OrderItems.AddRange(orderItems);
                _context.CartItems.RemoveRange(cartItems);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return Json(new { success = true, orderId = order.Id });
            }
            catch
            {
                await transaction.RollbackAsync();
                return Json(new { success = false, message = "Không thể xử lý đơn hàng. Vui lòng thử lại." });
            }
        }
        // public IActionResult Wishlist()
        // {
        //     return View(_wishlist);
        // }
    }
}
