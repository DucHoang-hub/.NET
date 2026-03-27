using Microsoft.AspNetCore.Mvc;
using FrestLandingPage.Models;
// using FrestLandingPage.Data;
using System.Reflection;
using System.Xml;

namespace FrestLandingPage.Controllers
{
    public class ShopController : Controller
    {
        // private readonly ApplicationDbContext _context;

        // public ShopController(ApplicationDbContext context)
        // {
        //     _context = context;
        // }
        public IActionResult Index()
        {
            var products = GetSampleProducts();
            ViewBag.WishlistIds = _wishlist.Select(p => p.Id).ToList();
            return View(products);
        }

        public IActionResult ProductList()
        {
            var products = GetSampleProducts();
            return View(products);
        }

        public IActionResult AddProduct()
        {
            return View();
        }

        private static List<Product> _wishlist = new List<Product>();

        [HttpPost]
        public IActionResult AddToWishlistAPI(int id)
        {
            var existing = _wishlist.FirstOrDefault(p => p.Id == id);
            if (existing != null)
            {
                // Already in wishlist → toggle off (remove)
                _wishlist.Remove(existing);
                return Json(new { success = true, action = "removed", message = "Removed from wishlist" });
            }
            else
            {
                var product = GetSampleProducts().FirstOrDefault(p => p.Id == id);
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

        private static List<CartItem> _cart = new List<CartItem>();

        public IActionResult AddToCart(int id, int quantity = 1){
            var product = GetSampleProducts().FirstOrDefault(p => p.Id == id);
            if(product == null){
                return NotFound();
            }

            var existingItem = _cart.FirstOrDefault(c => c.ProductId == id);
            if(existingItem != null){
                existingItem.Quantity +=  quantity;
            } else {
                _cart.Add(new CartItem{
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
        public IActionResult AddToCartAPI(int id, int quantity = 1)
        {
            var product = GetSampleProducts().FirstOrDefault(p => p.Id == id);
            if(product == null){
                return Json(new { success = false, message = "Product not found" });
            }

            var existingItem = _cart.FirstOrDefault(c => c.ProductId == id);
            if(existingItem != null){
                existingItem.Quantity += quantity;
            } else {
                _cart.Add(new CartItem{
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Price = product.Price,
                    Image = product.Image,
                    Quantity = quantity
                });
            }

            return Json(new { success = true, message = "Added to cart" });
        }

        // public async Task<IActionResult> ProcessOrder([FromBody] OrderViewModel model)
        // {
        //     if(ModelState.IsValid){
        //         var order = new Order{
        //             OrderDate = DateTime.Now,
        //             CustomerName = model.FullName,
        //             ShippingAddress = model.Address,
        //             TotalAmount = CalculateTotal(),
        //             Status = "Pending"
        //         };
                
        //         _context.Orders.Add(order);
        //         await _context.SaveChangesAsync();

        //         ClearCart();

        //         return Json(new { success = true, orderId = order.Id });
        //     }
        //     return Json(new { success = false, massage="Dữ liệu không hợp lệ"});
        // }
        public IActionResult Cart(){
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

        private List<Product> GetSampleProducts()
        {
            return new List<Product>
            {
                new Product { Id = 1, Code = "SF-001", Name = "Nordic Velvet Sofa", Description = "3-seater velvet sofa with solid oak legs, Scandinavian design", Category = "Sofa", Image = "/images/products/img1.png", Price = 1299.99m, Stock = 45, SKU = 10001, Qty = 892, Status = "Publish", Material = "Velvet & Oak", Dimensions = "220x90x85 cm", Color = "Emerald Green", Rating = 4.8, CreatedDate = DateTime.Now.AddDays(-30) },
                new Product { Id = 2, Code = "TB-002", Name = "Marble Dining Table", Description = "Italian Carrara marble top dining table, seats 6", Category = "Table", Image = "/images/products/img2.png", Price = 1849.50m, Stock = 18, SKU = 10002, Qty = 354, Status = "Publish", Material = "Marble & Steel", Dimensions = "180x90x75 cm", Color = "White/Gold", Rating = 4.9, CreatedDate = DateTime.Now.AddDays(-25) },
                new Product { Id = 3, Code = "BD-003", Name = "King Platform Bed Frame", Description = "Upholstered king bed with wingback headboard", Category = "Bed", Image = "/images/products/img3.png", Price = 1599.00m, Stock = 22, SKU = 10003, Qty = 423, Status = "Scheduled", Material = "Linen & Pine", Dimensions = "200x180x120 cm", Color = "Light Gray", Rating = 4.7, CreatedDate = DateTime.Now.AddDays(-20) },
                new Product { Id = 4, Code = "CH-004", Name = "Eames Lounge Chair", Description = "Replica mid-century lounge chair with ottoman", Category = "Chair", Image = "/images/products/img4.png", Price = 899.99m, Stock = 35, SKU = 10004, Qty = 1205, Status = "Publish", Material = "Leather & Walnut", Dimensions = "84x85x89 cm", Color = "Black/Walnut", Rating = 4.8, CreatedDate = DateTime.Now.AddDays(-15) },
                new Product { Id = 5, Code = "TB-005", Name = "Glass Coffee Table", Description = "Tempered glass coffee table with brushed gold frame", Category = "Table", Image = "/images/products/img5.png", Price = 449.00m, Stock = 58, SKU = 10005, Qty = 867, Status = "Publish", Material = "Glass & Steel", Dimensions = "120x60x45 cm", Color = "Clear/Gold", Rating = 4.5, CreatedDate = DateTime.Now.AddDays(-12) },
                new Product { Id = 6, Code = "SH-006", Name = "Modular Bookshelf", Description = "5-tier industrial bookshelf with metal frame", Category = "Shelf", Image = "/images/products/img6.png", Price = 329.99m, Stock = 67, SKU = 10006, Qty = 1034, Status = "Publish", Material = "Wood & Iron", Dimensions = "80x30x180 cm", Color = "Rustic Brown", Rating = 4.3, CreatedDate = DateTime.Now.AddDays(-10) },
                new Product { Id = 7, Code = "SF-007", Name = "L-Shape Sectional Sofa", Description = "Corner sectional sofa with chaise lounge, reversible", Category = "Sofa", Image = "/images/products/img7.png", Price = 1749.00m, Stock = 14, SKU = 10007, Qty = 512, Status = "Scheduled", Material = "Fabric & Foam", Dimensions = "280x170x85 cm", Color = "Charcoal Gray", Rating = 4.6, CreatedDate = DateTime.Now.AddDays(-8) },
                new Product { Id = 8, Code = "CB-008", Name = "Kitchen Island Cart", Description = "Rolling kitchen island with granite top and wine rack", Category = "Cabinet", Image = "/images/products/img8.png", Price = 799.50m, Stock = 19, SKU = 10008, Qty = 267, Status = "Publish", Material = "Wood & Granite", Dimensions = "120x60x90 cm", Color = "White/Gray", Rating = 4.7, CreatedDate = DateTime.Now.AddDays(-7) },
                new Product { Id = 9, Code = "DK-009", Name = "Standing Desk Electric", Description = "Height-adjustable standing desk with memory presets", Category = "Desk", Image = "/images/products/img9.png", Price = 679.99m, Stock = 41, SKU = 10009, Qty = 789, Status = "Publish", Material = "Bamboo & Steel", Dimensions = "160x80x65-130 cm", Color = "Natural/Black", Rating = 4.9, CreatedDate = DateTime.Now.AddDays(-5) },
                new Product { Id = 10, Code = "CB-010", Name = "Wardrobe Closet System", Description = "Walk-in wardrobe with mirror doors and LED lighting", Category = "Cabinet", Image = "/images/products/img10.png", Price = 2199.00m, Stock = 8, SKU = 10010, Qty = 156, Status = "Publish", Material = "MDF & Mirror", Dimensions = "250x60x220 cm", Color = "Matte White", Rating = 4.6, CreatedDate = DateTime.Now.AddDays(-3) },
                new Product { Id = 11, Code = "CH-011", Name = "Rattan Accent Chair", Description = "Hand-woven natural rattan chair with cushion", Category = "Chair", Image = "/images/products/img11.png", Price = 349.00m, Stock = 52, SKU = 10011, Qty = 934, Status = "Publish", Material = "Natural Rattan", Dimensions = "70x75x80 cm", Color = "Natural/Cream", Rating = 4.4, CreatedDate = DateTime.Now.AddDays(-2) },
                new Product { Id = 12, Code = "BD-012", Name = "Nightstand with Drawer", Description = "Modern nightstand with wireless charger and USB ports", Category = "Bed", Image = "/images/products/img12.png", Price = 269.50m, Stock = 73, SKU = 10012, Qty = 1445, Status = "Publish", Material = "Oak & Tech", Dimensions = "50x40x55 cm", Color = "Natural Oak", Rating = 4.5, CreatedDate = DateTime.Now.AddDays(-1) },
                new Product { Id = 13, Code = "TB-014", Name = "Console Table Entryway", Description = "Slim console table with 2 drawers, hall or entryway", Category = "Table", Image = "/images/products/img13.png", Price = 399.00m, Stock = 44, SKU = 10014, Qty = 623, Status = "Inactive", Material = "Solid Mango", Dimensions = "120x35x80 cm", Color = "Espresso", Rating = 4.4, CreatedDate = DateTime.Now },
                new Product { Id = 14, Code = "SF-015", Name = "Chesterfield Sofa", Description = "Classic button-tufted Chesterfield in genuine leather", Category = "Sofa", Image = "/images/products/img14.png", Price = 2399.00m, Stock = 11, SKU = 10015, Qty = 198, Status = "Publish", Material = "Top-grain Leather", Dimensions = "230x90x80 cm", Color = "Cognac Brown", Rating = 4.9, CreatedDate = DateTime.Now },
                new Product { Id = 15, Code = "CH-016", Name = "Dining Chair Set (4)", Description = "Set of 4 modern dining chairs with cushioned seat", Category = "Chair", Image = "/images/products/img15.png", Price = 549.99m, Stock = 37, SKU = 10016, Qty = 778, Status = "Publish", Material = "PU Leather & Metal", Dimensions = "45x52x82 cm", Color = "Tan/Black", Rating = 4.6, CreatedDate = DateTime.Now.AddDays(-18) },
                new Product { Id = 16, Code = "DC-017", Name = "Outdoor Patio Set", Description = "4-piece weather-resistant patio conversation set", Category = "Decor", Image = "/images/products/img16.png", Price = 1299.00m, Stock = 16, SKU = 10017, Qty = 234, Status = "Scheduled", Material = "Aluminum & Olefin", Dimensions = "250x200x75 cm", Color = "Gray/Teal", Rating = 4.7, CreatedDate = DateTime.Now.AddDays(-22) },
                new Product { Id = 17, Code = "SH-018", Name = "Floating Wall Shelves", Description = "Set of 3 floating shelves in different sizes", Category = "Shelf", Image = "/images/products/img17.png", Price = 129.99m, Stock = 92, SKU = 10018, Qty = 2134, Status = "Publish", Material = "Solid Pine", Dimensions = "60/80/100x20x3 cm", Color = "Walnut", Rating = 4.2, CreatedDate = DateTime.Now.AddDays(-14) },
                new Product { Id = 18, Code = "CB-019", Name = "TV Media Console", Description = "Floating TV console with cable management system", Category = "Cabinet", Image = "/images/products/img18.png", Price = 529.00m, Stock = 31, SKU = 10019, Qty = 489, Status = "Publish", Material = "Engineered Wood", Dimensions = "180x40x45 cm", Color = "Dark Walnut", Rating = 4.8, CreatedDate = DateTime.Now.AddDays(-9) },
                new Product { Id = 19, Code = "DK-020", Name = "Kids Study Desk", Description = "Height-adjustable kids desk with tilting top and drawer", Category = "Desk", Image = "/images/products/img19.png", Price = 299.99m, Stock = 48, SKU = 10020, Qty = 901, Status = "Publish", Material = "MDF & Steel", Dimensions = "100x60x55-75 cm", Color = "Blue/White", Rating = 4.5, CreatedDate = DateTime.Now.AddDays(-6) },
                new Product { Id = 20, Code = "DK-021", Name = "L-Shaped Office Desk", Description = "Spacious L-shaped desk with monitor stand and cable tray", Category = "Desk", Image = "/images/products/img20.png", Price = 579.00m, Stock = 27, SKU = 10021, Qty = 534, Status = "Inactive", Material = "Engineered Wood", Dimensions = "160x120x75 cm", Color = "Black/Oak", Rating = 4.6, CreatedDate = DateTime.Now.AddDays(-11) },
                new Product { Id = 21, Code = "BD-022", Name = "Vanity Makeup Table", Description = "Hollywood vanity with LED mirror and velvet stool", Category = "Bed", Image = "/images/products/img21.png", Price = 479.99m, Stock = 33, SKU = 10022, Qty = 445, Status = "Publish", Material = "MDF & Glass", Dimensions = "100x45x140 cm", Color = "Rose Gold/White", Rating = 4.7, CreatedDate = DateTime.Now.AddDays(-16) },
                new Product { Id = 22, Code = "SF-023", Name = "Futon Sofa Bed", Description = "Convertible futon with storage compartment", Category = "Sofa", Image = "/images/products/img1.png", Price = 649.99m, Stock = 39, SKU = 10023, Qty = 678, Status = "Publish", Material = "Linen & Foam", Dimensions = "200x90x85 cm", Color = "Navy Blue", Rating = 4.4, CreatedDate = DateTime.Now.AddDays(-4) },
                new Product { Id = 23, Code = "LT-024", Name = "Pendant Ceiling Light", Description = "Modern geometric pendant lamp, adjustable height", Category = "Lighting", Image = "/images/products/img22.png", Price = 159.00m, Stock = 76, SKU = 10024, Qty = 1890, Status = "Publish", Material = "Metal & Glass", Dimensions = "30x30x120 cm", Color = "Matte Black", Rating = 4.3, CreatedDate = DateTime.Now.AddDays(-13) },
                new Product { Id = 24, Code = "DC-025", Name = "Woven Area Rug 8x10", Description = "Hand-woven jute area rug, eco-friendly natural fiber", Category = "Decor", Image = "/images/products/img23.png", Price = 349.00m, Stock = 42, SKU = 10025, Qty = 723, Status = "Publish", Material = "Natural Jute", Dimensions = "240x300 cm", Color = "Natural Beige", Rating = 4.5, CreatedDate = DateTime.Now.AddDays(-7) },
                new Product { Id = 25, Code = "CB-026", Name = "Bathroom Vanity Unit", Description = "Wall-mounted vanity with ceramic basin and mirror", Category = "Cabinet", Image = "/images/products/img24.png", Price = 689.00m, Stock = 21, SKU = 10026, Qty = 312, Status = "Publish", Material = "Bamboo & Ceramic", Dimensions = "80x45x85 cm", Color = "Natural Bamboo", Rating = 4.6, CreatedDate = DateTime.Now.AddDays(-19) },
                new Product { Id = 26, Code = "CH-027", Name = "Bar Stool Set (2)", Description = "Set of 2 swivel bar stools with footrest, adjustable", Category = "Chair", Image = "/images/products/img25.png", Price = 279.00m, Stock = 62, SKU = 10027, Qty = 987, Status = "Publish", Material = "PU Leather & Chrome", Dimensions = "42x42x60-82 cm", Color = "Cream/Chrome", Rating = 4.4, CreatedDate = DateTime.Now.AddDays(-3) },
                new Product { Id = 27, Code = "TB-029", Name = "Round Dining Table", Description = "Solid walnut round table with pedestal base, seats 4", Category = "Table", Image = "/images/products/img4.png", Price = 999.00m, Stock = 25, SKU = 10029, Qty = 356, Status = "Inactive", Material = "Solid Walnut", Dimensions = "Ø120x75 cm", Color = "Dark Walnut", Rating = 4.8, CreatedDate = DateTime.Now.AddDays(-2) },
            };
        }
    }
}
