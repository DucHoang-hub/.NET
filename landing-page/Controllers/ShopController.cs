using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers
{
    public class ShopController : Controller
    {
        private readonly ApplicationDbContext _context;

        public ShopController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .ToListAsync();
            ViewBag.WishlistIds = _wishlist.Select(p => p.Id).ToList();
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

        // In-memory wishlist (session-based in production)
        private static List<Product> _wishlist = new List<Product>();

        [HttpPost]
        public async Task<IActionResult> AddToWishlistAPI(int id)
        {
            var existing = _wishlist.FirstOrDefault(p => p.Id == id);
            if (existing != null)
            {
                _wishlist.Remove(existing);
                return Json(new { success = true, action = "removed", message = "Removed from wishlist" });
            }
            else
            {
                var product = await _context.Products.FindAsync(id);
                if (product != null)
                {
                    _wishlist.Add(product);
                }
                return Json(new { success = true, action = "added", message = "Added to wishlist" });
            }
        }

        [HttpPost]
        public IActionResult RemoveFromWishlistAPI(int id)
        {
            var existing = _wishlist.FirstOrDefault(p => p.Id == id);
            if (existing != null)
            {
                _wishlist.Remove(existing);
                return Json(new { success = true, message = "Removed from wishlist" });
            }
            return Json(new { success = false, message = "Item not found" });
        }

        // In-memory cart (session-based in production)
        private static List<CartItem> _cart = new List<CartItem>();

        public async Task<IActionResult> AddToCart(int id, int quantity = 1)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            var existingItem = _cart.FirstOrDefault(c => c.ProductId == id);
            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                _cart.Add(new CartItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Price = product.Price,
                    Image = product.Image,
                    Quantity = quantity
                });
            }

            return RedirectToAction("Cart");
        }

        [HttpPost]
        public async Task<IActionResult> AddToCartAPI(int id, int quantity = 1)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return Json(new { success = false, message = "Product not found" });
            }

            var existingItem = _cart.FirstOrDefault(c => c.ProductId == id);
            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                _cart.Add(new CartItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Price = product.Price,
                    Image = product.Image,
                    Quantity = quantity
                });
            }

            return Json(new { success = true, message = "Added to cart" });
        }

        public async Task<IActionResult> ProcessOrder([FromBody] OrderViewModel model)
        {
            if (ModelState.IsValid)
            {
                // Create or find customer address
                var order = new Order
                {
                    OrderDate = DateTime.UtcNow,
                    TotalAmount = _cart.Sum(c => c.TotalPrice),
                    Status = "Pending",
                    Notes = $"Guest: {model.FullName}, Phone: {model.Phone}, Address: {model.Address}",
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // Add order items (no ProductName field; uses FK to Product)
                foreach (var cartItem in _cart)
                {
                    _context.OrderItems.Add(new OrderItem
                    {
                        OrderId = order.Id,
                        ProductId = cartItem.ProductId,
                        Price = cartItem.Price,
                        Quantity = cartItem.Quantity
                    });
                }
                await _context.SaveChangesAsync();

                _cart.Clear();

                return Json(new { success = true, orderId = order.Id });
            }
            return Json(new { success = false, message = "Dữ liệu không hợp lệ" });
        }

        public IActionResult Cart()
        {
            return View(_cart);
        }

        public IActionResult CheckOut()
        {
            return View(_cart);
        }

        public IActionResult Wishlist()
        {
            return View(_wishlist);
        }
    }
}
