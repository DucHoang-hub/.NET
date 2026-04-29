using FrestLandingPage.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Globalization;
using System.Net.Http.Json;
using System.Text;
using System.Text.RegularExpressions;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/AiChat")]
    [ApiController]
    public class AiChatController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AiChatController> _logger;

        private static readonly Regex CodeRegex = new Regex("[A-Z]{2,4}[\\s-]*\\d{2,6}", RegexOptions.IgnoreCase | RegexOptions.Compiled);
        private static readonly Regex SkuRegex = new Regex("(?:\\bsku\\b|ma\\s*sku)\\s*(?:=|:)?\\s*([A-Za-z0-9-]+)", RegexOptions.IgnoreCase | RegexOptions.Compiled);
        private static readonly string[] QuantityKeywords = new[] { "so luong", "bao nhieu", "ton kho", "con bao nhieu", "qty", "sl" };
        private static readonly string[] PriceKeywords = new[] { "gia", "price" };
        private static readonly string[] InfoKeywords = new[] { "thong tin", "chi tiet", "detail", "information", "toan bo" };
        private static readonly string[] DeleteKeywords = new[] { "xoa", "delete", "remove" };
        private static readonly string[] UpdateKeywords = new[] { "sua", "cap nhat", "update" };
        private static readonly string[] CreateKeywords = new[] { "them", "tao", "create", "add" };
        private static readonly string[] CategoryKeywords = new[] { "category", "danh muc", "loai", "nhom" };
        private static readonly string[] StockKeywords = new[] { "ton kho", "stock" };
        private static readonly string[] QtyRangeKeywords = new[] { "so luong", "qty", "sl" };
        private static readonly string[] SkuKeywords = new[] { "sku" };
        private static readonly string[] NameNoisePhrases = new[]
        {
            "san pham", "ten", "la", "co", "hoi", "cho", "toi", "muon", "xin", "vui long",
            "gia", "price", "thong tin", "chi tiet", "detail", "information", "toan bo",
            "ma", "code", "sku", "trang thai", "status"
        };
        private static readonly HashSet<string> NoiseTokens = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "san", "pham", "ten", "la", "co", "hoi", "cho", "toi", "muon", "xin", "vui", "long",
            "so", "luong", "bao", "nhieu", "ton", "kho", "con", "qty", "sl", "sku", "ma", "code",
            "gia", "price", "thong", "tin", "chi", "tiet", "detail", "information", "toan", "bo",
            "xoa", "delete", "remove", "sua", "cap", "nhat", "update", "them", "tao", "create", "add"
        };

        public AiChatController(
            ApplicationDbContext context,
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration,
            ILogger<AiChatController> logger)
        {
            _context = context;
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpPost("search")]
        public async Task<IActionResult> Search([FromBody] AiChatRequest request)
        {
            var question = request?.Question?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(question))
            {
                return Ok(new { message = "Vui lòng nhập từ khóa cần tìm.", products = Array.Empty<object>() });
            }

            var mutationResult = await TryHandleMutationAsync(question);
            if (mutationResult != null)
            {
                return Ok(mutationResult);
            }

            var categoryResult = await TryHandleCategoryLookupAsync(question);
            if (categoryResult != null)
            {
                return Ok(categoryResult);
            }

            var quantityRangeResult = await TryHandleQuantityRangeAsync(question);
            if (quantityRangeResult != null)
            {
                return Ok(quantityRangeResult);
            }

            var priceRangeResult = await TryHandlePriceRangeAsync(question);
            if (priceRangeResult != null)
            {
                return Ok(priceRangeResult);
            }

            var priceResult = await TryHandlePriceLookupAsync(question);
            if (priceResult != null)
            {
                return Ok(priceResult);
            }

            var infoResult = await TryHandleInfoLookupAsync(question);
            if (infoResult != null)
            {
                return Ok(infoResult);
            }

            var quantityResult = await TryHandleQuantityLookupAsync(question);
            if (quantityResult != null)
            {
                return Ok(quantityResult);
            }

            var codeResult = await TryHandleCodeLookupAsync(question);
            if (codeResult != null)
            {
                return Ok(codeResult);
            }

            var aiResponse = await QueryAiEngineAsync(question);
            if (aiResponse == null)
            {
                return Ok(new
                {
                    message = "AI nội bộ chưa sẵn sàng. Vui lòng thử lại sau.",
                    products = Array.Empty<object>()
                });
            }

            if (!aiResponse.Success)
            {
                return Ok(new
                {
                    message = string.IsNullOrWhiteSpace(aiResponse.Message)
                        ? "AI nội bộ chưa sẵn sàng. Vui lòng thử lại sau."
                        : aiResponse.Message,
                    products = Array.Empty<object>()
                });
            }

            if (aiResponse.IsChitChat)
            {
                return Ok(new
                {
                    message = string.IsNullOrWhiteSpace(aiResponse.Message)
                        ? "Xin chào! Bạn cần tìm gì?"
                        : aiResponse.Message,
                    products = Array.Empty<object>(),
                    isChitChat = true
                });
            }

            var resultIds = aiResponse.Data?.Select(item => item.Id).Distinct().ToList() ?? new List<int>();
            if (resultIds.Count == 0)
            {
                return Ok(new
                {
                    message = string.IsNullOrWhiteSpace(aiResponse.Message)
                        ? "Mình chưa tìm thấy sản phẩm phù hợp trong kho."
                        : aiResponse.Message,
                    products = Array.Empty<object>(),
                    isChitChat = false
                });
            }

            var products = await _context.Products
                .AsNoTracking()
                .Include(product => product.Category)
                .Where(product => !product.IsDeleted && resultIds.Contains(product.Id))
                .Select(product => new
                {
                    product.Id,
                    product.Name,
                    product.Code,
                    product.Description,
                    product.Material,
                    product.Color,
                    product.Image,
                    product.Price,
                    product.Status,
                    product.Stock,
                    product.SKU,
                    product.Qty,
                    CategoryName = product.Category != null ? product.Category.Name : "Không có danh mục"
                })
                .ToListAsync();

            var productLookup = products.ToDictionary(product => product.Id);
            var orderedProducts = new List<object>();

            foreach (var result in aiResponse.Data ?? Enumerable.Empty<AiSearchItem>())
            {
                if (!productLookup.TryGetValue(result.Id, out var product))
                {
                    continue;
                }

                orderedProducts.Add(new
                {
                    id = product.Id,
                    name = product.Name,
                    price = product.Price,
                    image = product.Image,
                    description = product.Description,
                    code = product.Code,
                    category = product.CategoryName,
                    material = product.Material,
                    color = product.Color,
                    stock = product.Stock,
                    sku = product.SKU,
                    qty = product.Qty,
                    status = product.Status,
                    score = result.Score
                });
            }

            if (orderedProducts.Count == 0)
            {
                return Ok(new
                {
                    message = "Mình chưa tìm thấy sản phẩm phù hợp trong kho.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                });
            }

            return Ok(new
            {
                message = string.IsNullOrWhiteSpace(aiResponse.Message)
                    ? $"Mình đã tìm thấy {orderedProducts.Count} sản phẩm phù hợp nhất."
                    : aiResponse.Message,
                products = orderedProducts,
                isChitChat = false
            });
        }

        private async Task<AiSearchResponse?> QueryAiEngineAsync(string question)
        {
            var baseUrl = _configuration["AiSearch:BaseUrl"];
            if (string.IsNullOrWhiteSpace(baseUrl))
            {
                baseUrl = "http://localhost:3000";
            }

            var endpoint = $"{baseUrl.TrimEnd('/')}/api/ask-ai";
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(10);

            try
            {
                using var response = await client.PostAsJsonAsync(endpoint, new { question });
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("AI engine responded with status {StatusCode}", response.StatusCode);
                    return null;
                }

                return await response.Content.ReadFromJsonAsync<AiSearchResponse>();
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to call AI engine");
                return null;
            }
        }

        private async Task<object?> TryHandleCodeLookupAsync(string question)
        {
            var match = CodeRegex.Match(question);
            if (!match.Success)
            {
                return null;
            }

            var matched = await FindProductByCodeOrNameAsync(question, allowName: false);
            if (matched == null)
            {
                return new
                {
                    message = $"Không tìm thấy sản phẩm có mã {match.Value.ToUpperInvariant()}.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            return new
            {
                message = BuildProductDetailMessage(matched),
                products = new[] { BuildWidgetProduct(matched, score: 1) },
                isChitChat = false
            };
        }

        private async Task<object?> TryHandleQuantityLookupAsync(string question)
        {
            var normalizedQuestion = NormalizeText(question);
            if (!IsQuantityIntent(normalizedQuestion))
            {
                return null;
            }

            var productInfo = await FindProductByCodeOrNameAsync(question, allowName: true);
            if (productInfo == null)
            {
                return new
                {
                    message = "Mình chưa tìm thấy sản phẩm phù hợp để trả lời số lượng.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var quantityMessage = $"Sản phẩm \"{productInfo.Name}\" (SKU: {productInfo.SKU}) hiện còn {productInfo.Qty} (Qty), tồn kho {productInfo.Stock}.";

            return new
            {
                message = quantityMessage,
                products = new[] { BuildWidgetProduct(productInfo, score: 1) },
                isChitChat = false
            };
        }

        private async Task<object?> TryHandlePriceLookupAsync(string question)
        {
            var normalized = NormalizeText(question);
            if (!PriceKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return null;
            }

            if (IsPriceRangeIntent(question, normalized))
            {
                return null;
            }

            var productInfo = await FindProductByCodeOrNameAsync(question, allowName: true);
            if (productInfo == null)
            {
                return new
                {
                    message = "Mình chưa tìm thấy sản phẩm để báo giá.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var priceText = FormatPrice(productInfo.Price);
            return new
            {
                message = $"Giá của \"{productInfo.Name}\" (mã {productInfo.Code}) là {priceText}.",
                products = new[] { BuildWidgetProduct(productInfo, score: 1) },
                isChitChat = false
            };
        }

        private async Task<object?> TryHandleInfoLookupAsync(string question)
        {
            var normalized = NormalizeText(question);
            if (!InfoKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return null;
            }

            var productInfo = await FindProductByCodeOrNameAsync(question, allowName: true);
            if (productInfo == null)
            {
                return new
                {
                    message = "Mình chưa tìm thấy sản phẩm để hiển thị thông tin.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var detailMessage = BuildProductDetailMessage(productInfo);
            return new
            {
                message = detailMessage,
                products = new[] { BuildWidgetProduct(productInfo, score: 1) },
                isChitChat = false
            };
        }

        private async Task<object?> TryHandlePriceRangeAsync(string question)
        {
            var normalized = NormalizeText(question);
            if (!PriceKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return null;
            }

            if (!TryExtractPriceRange(question, normalized, out var comparison))
            {
                return null;
            }

            var query = _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Where(p => !p.IsDeleted);

            if (comparison.IsAbove)
            {
                query = query.Where(p => p.Price >= comparison.Value)
                    .OrderByDescending(p => p.Price);
            }
            else
            {
                query = query.Where(p => p.Price <= comparison.Value)
                    .OrderBy(p => p.Price);
            }

            var items = await query
                .Take(5)
                .Select(p => new ProductLookupItem
                {
                    Id = p.Id,
                    Name = p.Name,
                    Code = p.Code,
                    SKU = p.SKU,
                    Description = p.Description,
                    Material = p.Material,
                    Color = p.Color,
                    Image = p.Image,
                    Price = p.Price,
                    Qty = p.Qty,
                    Stock = p.Stock,
                    Status = p.Status,
                    CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                })
                .ToListAsync();

            var message = items.Count == 0
                ? $"Mình chưa tìm thấy sản phẩm có giá {(comparison.IsAbove ? "trên" : "dưới")} {FormatPrice(comparison.Value)}."
                : $"Tìm thấy {items.Count} sản phẩm có giá {(comparison.IsAbove ? "trên" : "dưới")} {FormatPrice(comparison.Value)}.";

            return new
            {
                message,
                products = items.Select(item => BuildWidgetProduct(item, score: 1)).ToArray(),
                isChitChat = false
            };
        }

        private async Task<object?> TryHandleCategoryLookupAsync(string question)
        {
            var normalized = NormalizeText(question);
            if (!CategoryKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return null;
            }

            var categoryName = ExtractCategoryName(normalized);
            if (string.IsNullOrWhiteSpace(categoryName))
            {
                return new
                {
                    message = "Bạn muốn tìm theo category nào?",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var category = await ResolveCategoryAsync(categoryName);
            if (category == null)
            {
                return new
                {
                    message = $"Không tìm thấy category \"{categoryName}\".",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var items = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Where(p => !p.IsDeleted && p.CategoryId == category.Id)
                .OrderByDescending(p => p.CreatedAt)
                .Take(5)
                .Select(p => new ProductLookupItem
                {
                    Id = p.Id,
                    Name = p.Name,
                    Code = p.Code,
                    SKU = p.SKU,
                    Description = p.Description,
                    Material = p.Material,
                    Color = p.Color,
                    Image = p.Image,
                    Price = p.Price,
                    Qty = p.Qty,
                    Stock = p.Stock,
                    Status = p.Status,
                    CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                })
                .ToListAsync();

            var message = items.Count == 0
                ? $"Chưa có sản phẩm trong category \"{category.Name}\"."
                : $"Tìm thấy {items.Count} sản phẩm trong category \"{category.Name}\".";

            return new
            {
                message,
                products = items.Select(item => BuildWidgetProduct(item, score: 1)).ToArray(),
                isChitChat = false
            };
        }

        private async Task<object?> TryHandleQuantityRangeAsync(string question)
        {
            var normalized = NormalizeText(question);
            if (!QtyRangeKeywords.Any(keyword => normalized.Contains(keyword)) &&
                !StockKeywords.Any(keyword => normalized.Contains(keyword)) &&
                !SkuKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return null;
            }

            if (!TryExtractNumericComparison(normalized, question, out var comparison))
            {
                return null;
            }

            var baseQuery = _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Where(p => !p.IsDeleted);

            List<ProductLookupItem> items;

            if (comparison.Field == NumericField.Sku)
            {
                var all = await baseQuery
                    .Select(p => new ProductLookupItem
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Code = p.Code,
                        SKU = p.SKU,
                        Description = p.Description,
                        Material = p.Material,
                        Color = p.Color,
                        Image = p.Image,
                        Price = p.Price,
                        Qty = p.Qty,
                        Stock = p.Stock,
                        Status = p.Status,
                        CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                    })
                    .ToListAsync();

                items = all
                    .Where(item => TryParseSkuNumber(item.SKU, out var skuValue) &&
                                   (comparison.IsAbove ? skuValue >= comparison.Value : skuValue <= comparison.Value))
                    .OrderByDescending(item => item.Price)
                    .Take(5)
                    .ToList();
            }
            else
            {
                if (comparison.Field == NumericField.Stock)
                {
                    baseQuery = comparison.IsAbove
                        ? baseQuery.Where(p => p.Stock >= comparison.Value)
                        : baseQuery.Where(p => p.Stock <= comparison.Value);
                }
                else
                {
                    baseQuery = comparison.IsAbove
                        ? baseQuery.Where(p => p.Qty >= comparison.Value)
                        : baseQuery.Where(p => p.Qty <= comparison.Value);
                }

                items = await baseQuery
                    .OrderByDescending(p => p.CreatedAt)
                    .Take(5)
                    .Select(p => new ProductLookupItem
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Code = p.Code,
                        SKU = p.SKU,
                        Description = p.Description,
                        Material = p.Material,
                        Color = p.Color,
                        Image = p.Image,
                        Price = p.Price,
                        Qty = p.Qty,
                        Stock = p.Stock,
                        Status = p.Status,
                        CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                    })
                    .ToListAsync();
            }

            var fieldLabel = comparison.Field == NumericField.Stock ? "tồn kho" :
                comparison.Field == NumericField.Sku ? "SKU" : "số lượng";

            var message = items.Count == 0
                ? $"Chưa tìm thấy sản phẩm có {fieldLabel} {(comparison.IsAbove ? "trên" : "dưới")} {comparison.Value}."
                : $"Tìm thấy {items.Count} sản phẩm có {fieldLabel} {(comparison.IsAbove ? "trên" : "dưới")} {comparison.Value}.";

            return new
            {
                message,
                products = items.Select(item => BuildWidgetProduct(item, score: 1)).ToArray(),
                isChitChat = false
            };
        }

        private async Task<object?> TryHandleMutationAsync(string question)
        {
            var normalized = NormalizeText(question);

            if (DeleteKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return await HandleDeleteAsync(question);
            }

            if (UpdateKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return await HandleUpdateAsync(question);
            }

            if (CreateKeywords.Any(keyword => normalized.Contains(keyword)))
            {
                return await HandleCreateAsync(question);
            }

            return null;
        }

        private async Task<object?> HandleDeleteAsync(string question)
        {
            if (!(User?.Identity?.IsAuthenticated ?? false))
            {
                return new
                {
                    message = "Bạn cần đăng nhập để xóa sản phẩm.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var productInfo = await FindProductByCodeOrNameAsync(question, allowName: true);
            if (productInfo == null)
            {
                return new
                {
                    message = "Không tìm thấy sản phẩm để xóa.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var deleted = await DeleteProductByApiAsync(productInfo.Id);
            if (!deleted)
            {
                return new
                {
                    message = "Không thể xóa sản phẩm, vui lòng thử lại.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            return new
            {
                message = $"Đã xóa sản phẩm \"{productInfo.Name}\" (mã {productInfo.Code}).",
                products = Array.Empty<object>(),
                isChitChat = false
            };
        }

        private async Task<object?> HandleUpdateAsync(string question)
        {
            if (!(User?.Identity?.IsAuthenticated ?? false))
            {
                return new
                {
                    message = "Bạn cần đăng nhập để sửa sản phẩm.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var productInfo = await FindProductByCodeOrNameAsync(question, allowName: true);
            if (productInfo == null)
            {
                return new
                {
                    message = "Không tìm thấy sản phẩm để cập nhật.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var update = ExtractUpdateFields(question);
            if (!update.HasAny)
            {
                return new
                {
                    message = "Bạn muốn cập nhật trường nào? Ví dụ: \"sửa sản phẩm SF-007 giá 1299\" hoặc \"cập nhật stock 50 cho Sofa cushion\".",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == productInfo.Id && !p.IsDeleted);
            if (product == null)
            {
                return new
                {
                    message = "Không tìm thấy sản phẩm để cập nhật.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            if (update.Price.HasValue) product.Price = update.Price.Value;
            if (update.Stock.HasValue) product.Stock = update.Stock.Value;
            if (update.Qty.HasValue) product.Qty = update.Qty.Value;
            if (!string.IsNullOrWhiteSpace(update.Status)) product.Status = update.Status;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            var message = $"Đã cập nhật sản phẩm \"{product.Name}\".";
            return new
            {
                message,
                products = new[] { BuildWidgetProduct(productInfo, score: 1) },
                isChitChat = false
            };
        }

        private async Task<object?> HandleCreateAsync(string question)
        {
            if (!(User?.Identity?.IsAuthenticated ?? false))
            {
                return new
                {
                    message = "Bạn cần đăng nhập để thêm sản phẩm.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var create = ExtractCreateFields(question);
            if (!create.IsValid)
            {
                return new
                {
                    message = "Thiếu thông tin. Ví dụ: \"thêm sản phẩm code=SF-999, tên=Sofa mới, giá=1299, stock=10, qty=5\".",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            if (await _context.Products.AnyAsync(p => p.Code == create.Code))
            {
                return new
                {
                    message = $"Mã sản phẩm {create.Code} đã tồn tại.",
                    products = Array.Empty<object>(),
                    isChitChat = false
                };
            }

            var categoryId = await ResolveCategoryIdAsync(create.Category);
            var product = new Models.Product
            {
                Code = create.Code!,
                Name = create.Name!,
                Description = create.Description ?? string.Empty,
                CategoryId = categoryId,
                Image = create.Image ?? string.Empty,
                Price = create.Price!.Value,
                Stock = create.Stock ?? 0,
                SKU = create.Sku ?? string.Empty,
                Qty = create.Qty ?? 0,
                Status = create.Status ?? "Publish",
                Material = create.Material ?? string.Empty,
                Dimensions = create.Dimensions ?? string.Empty,
                Color = create.Color ?? string.Empty,
                Rating = 0,
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return new
            {
                message = $"Đã thêm sản phẩm \"{product.Name}\" với mã {product.Code}.",
                products = Array.Empty<object>(),
                isChitChat = false
            };
        }

        private async Task<ProductLookupItem?> FindProductByCodeOrNameAsync(string question, bool allowName)
        {
            var codeMatch = CodeRegex.Match(question);
            if (codeMatch.Success)
            {
                var code = NormalizeCode(codeMatch.Value);
                if (!string.IsNullOrWhiteSpace(code))
                {
                    var matched = await _context.Products
                        .AsNoTracking()
                        .Include(p => p.Category)
                        .Where(p => !p.IsDeleted)
                        .Select(p => new ProductLookupItem
                        {
                            Id = p.Id,
                            Name = p.Name,
                            Code = p.Code,
                            SKU = p.SKU,
                            Description = p.Description,
                            Material = p.Material,
                            Color = p.Color,
                            Image = p.Image,
                            Price = p.Price,
                            Qty = p.Qty,
                            Stock = p.Stock,
                            Status = p.Status,
                            CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                        })
                        .ToListAsync();

                    return matched.FirstOrDefault(p => NormalizeCode(p.Code) == code || NormalizeCode(p.SKU) == code);
                }
            }

            var skuToken = TryExtractSkuToken(question);
            if (!string.IsNullOrWhiteSpace(skuToken))
            {
                var skuNormalized = NormalizeCode(skuToken);
                var matched = await _context.Products
                    .AsNoTracking()
                    .Include(p => p.Category)
                    .Where(p => !p.IsDeleted)
                    .Select(p => new ProductLookupItem
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Code = p.Code,
                        SKU = p.SKU,
                        Description = p.Description,
                        Material = p.Material,
                        Color = p.Color,
                        Image = p.Image,
                        Price = p.Price,
                        Qty = p.Qty,
                        Stock = p.Stock,
                        Status = p.Status,
                        CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                    })
                    .ToListAsync();

                return matched.FirstOrDefault(p => NormalizeCode(p.SKU) == skuNormalized);
            }

            if (!allowName)
            {
                return null;
            }

            var normalizedQuestion = NormalizeText(question);
            var nameTokens = ExtractNameTokens(normalizedQuestion).ToList();
            if (nameTokens.Count == 0)
            {
                return null;
            }

            var products = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Where(p => !p.IsDeleted)
                .Select(p => new ProductLookupItem
                {
                    Id = p.Id,
                    Name = p.Name,
                    Code = p.Code,
                    SKU = p.SKU,
                    Description = p.Description,
                    Material = p.Material,
                    Color = p.Color,
                    Image = p.Image,
                    Price = p.Price,
                    Qty = p.Qty,
                    Stock = p.Stock,
                    Status = p.Status,
                    CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                })
                .ToListAsync();

            return products
                .Select(product => new
                {
                    Product = product,
                    Score = ScoreNameMatch(NormalizeText(product.Name), nameTokens)
                })
                .Where(item => item.Score > 0)
                .OrderByDescending(item => item.Score)
                .ThenByDescending(item => item.Product.Id)
                .Select(item => item.Product)
                .FirstOrDefault();
        }

        private static bool IsPriceRangeIntent(string question, string normalizedQuestion)
        {
            if (question.Contains('>') || question.Contains('<'))
            {
                return true;
            }

            return normalizedQuestion.Contains("tren") || normalizedQuestion.Contains("duoi") ||
                   normalizedQuestion.Contains("lon hon") || normalizedQuestion.Contains("nho hon");
        }

        private static bool TryExtractPriceRange(string question, string normalizedQuestion, out PriceComparison comparison)
        {
            comparison = new PriceComparison();

            var symbolMatch = Regex.Match(question, "(>=|<=|>|<)\\s*(\\d+(?:[.,]\\d+)?)\\s*(k|nghin|ngan|trieu|tr|t)?", RegexOptions.IgnoreCase);
            if (symbolMatch.Success)
            {
                var op = symbolMatch.Groups[1].Value;
                if (!TryParsePrice(symbolMatch.Groups[2].Value, symbolMatch.Groups[3].Value, out var value))
                {
                    return false;
                }

                comparison.IsAbove = op == ">" || op == ">=";
                comparison.Value = value;
                return true;
            }

            var textMatch = Regex.Match(normalizedQuestion, "(tren|duoi|lon hon|nho hon)\\s*(\\d+(?:[.,]\\d+)?)\\s*(k|nghin|ngan|trieu|tr|t)?", RegexOptions.IgnoreCase);
            if (!textMatch.Success)
            {
                return false;
            }

            if (!TryParsePrice(textMatch.Groups[2].Value, textMatch.Groups[3].Value, out var parsedValue))
            {
                return false;
            }

            comparison.IsAbove = textMatch.Groups[1].Value.Contains("tren") || textMatch.Groups[1].Value.Contains("lon hon");
            comparison.Value = parsedValue;
            return true;
        }

        private static bool TryParsePrice(string rawNumber, string? unit, out decimal value)
        {
            value = 0;
            if (!decimal.TryParse(rawNumber.Replace(',', '.'), NumberStyles.Any, CultureInfo.InvariantCulture, out var parsed))
            {
                return false;
            }

            var multiplier = unit?.ToLowerInvariant() switch
            {
                "k" or "nghin" or "ngan" => 1000m,
                "trieu" or "tr" or "t" => 1_000_000m,
                _ => 1m
            };

            value = parsed * multiplier;
            return true;
        }

        private static string FormatPrice(decimal value)
        {
            return string.Format(CultureInfo.InvariantCulture, "${0:N2}", value);
        }

        private static string BuildProductDetailMessage(ProductLookupItem item)
        {
            return $"Thông tin sản phẩm: Code {item.Code}, Tên {item.Name}, Category {item.CategoryName}, Stock {item.Stock}, SKU {item.SKU}, Price {FormatPrice(item.Price)}, Qty {item.Qty}, Status {item.Status}.";
        }

        private static ProductUpdateFields ExtractUpdateFields(string question)
        {
            var normalized = NormalizeText(question);
            var update = new ProductUpdateFields();

            var priceMatch = Regex.Match(normalized, "(gia|price)\\s*(?:la|=|:|thanh)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(k|nghin|ngan|trieu|tr|t)?", RegexOptions.IgnoreCase);
            if (priceMatch.Success && TryParsePrice(priceMatch.Groups[2].Value, priceMatch.Groups[3].Value, out var price))
            {
                update.Price = price;
            }

            var stockMatch = Regex.Match(normalized, "(stock|ton kho)\\s*(?:la|=|:|thanh)?\\s*(\\d+)", RegexOptions.IgnoreCase);
            if (stockMatch.Success && int.TryParse(stockMatch.Groups[2].Value, out var stock))
            {
                update.Stock = stock;
            }

            var qtyMatch = Regex.Match(normalized, "(qty|so luong|sl)\\s*(?:la|=|:|thanh)?\\s*(\\d+)", RegexOptions.IgnoreCase);
            if (qtyMatch.Success && int.TryParse(qtyMatch.Groups[2].Value, out var qty))
            {
                update.Qty = qty;
            }

            var statusMatch = Regex.Match(normalized, "(status|trang thai)\\s*(?:la|=|:)?\\s*(publish|inactive|scheduled)", RegexOptions.IgnoreCase);
            if (statusMatch.Success)
            {
                update.Status = CultureInfo.InvariantCulture.TextInfo.ToTitleCase(statusMatch.Groups[2].Value);
            }

            return update;
        }

        private static ProductCreateFields ExtractCreateFields(string question)
        {
            var result = new ProductCreateFields();

            result.Code = ExtractValue(question, "(?:ma\\s*code|ma|code)\\s*(?:=|:)?\\s*([A-Za-z0-9-]+)");
            result.Name = ExtractValue(question, "(?:ten\\s*san\\s*pham|ten|name)\\s*(?:=|:)?\\s*([^,;]+)");
            result.Sku = ExtractValue(question, "(?:sku)\\s*(?:=|:)?\\s*([A-Za-z0-9-]+)");
            result.Category = ExtractValue(question, "(?:category|danh\\s*muc)\\s*(?:=|:)?\\s*([^,;]+)");
            result.Status = ExtractValue(question, "(?:status|trang\\s*thai)\\s*(?:=|:)?\\s*(Publish|Inactive|Scheduled)");
            result.Material = ExtractValue(question, "(?:material|chat\\s*lieu)\\s*(?:=|:)?\\s*([^,;]+)");
            result.Color = ExtractValue(question, "(?:color|mau)\\s*(?:=|:)?\\s*([^,;]+)");
            result.Dimensions = ExtractValue(question, "(?:dimensions|kich\\s*thuoc)\\s*(?:=|:)?\\s*([^,;]+)");
            result.Description = ExtractValue(question, "(?:description|mo\\s*ta)\\s*(?:=|:)?\\s*([^,;]+)");

            var priceMatch = Regex.Match(question, "(?:gia|price)\\s*(?:=|:)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(k|nghin|ngan|trieu|tr|t)?", RegexOptions.IgnoreCase);
            if (priceMatch.Success && TryParsePrice(priceMatch.Groups[1].Value, priceMatch.Groups[2].Value, out var price))
            {
                result.Price = price;
            }

            var stockMatch = Regex.Match(question, "(?:stock|ton\\s*kho)\\s*(?:=|:)?\\s*(\\d+)", RegexOptions.IgnoreCase);
            if (stockMatch.Success && int.TryParse(stockMatch.Groups[1].Value, out var stock))
            {
                result.Stock = stock;
            }

            var qtyMatch = Regex.Match(question, "(?:qty|so\\s*luong|sl)\\s*(?:=|:)?\\s*(\\d+)", RegexOptions.IgnoreCase);
            if (qtyMatch.Success && int.TryParse(qtyMatch.Groups[1].Value, out var qty))
            {
                result.Qty = qty;
            }

            return result;
        }

        private static string? ExtractValue(string question, string pattern)
        {
            var match = Regex.Match(question, pattern, RegexOptions.IgnoreCase);
            return match.Success ? match.Groups[1].Value.Trim() : null;
        }

        private static string? ExtractCategoryName(string normalizedQuestion)
        {
            var match = Regex.Match(normalizedQuestion, "(category|danh muc|loai|nhom)\\s*(?:la|=|:)?\\s*([^,;]+)", RegexOptions.IgnoreCase);
            if (!match.Success)
            {
                return null;
            }

            return match.Groups[2].Value.Trim();
        }

        private async Task<CategoryLookup?> ResolveCategoryAsync(string categoryName)
        {
            var normalized = NormalizeText(categoryName);
            var categories = await _context.Categories
                .AsNoTracking()
                .Where(c => c.IsActive)
                .Select(c => new CategoryLookup { Id = c.Id, Name = c.Name })
                .ToListAsync();

            var direct = categories.FirstOrDefault(c => NormalizeText(c.Name) == normalized);
            if (direct != null)
            {
                return direct;
            }

            return categories.FirstOrDefault(c => NormalizeText(c.Name).Contains(normalized) || normalized.Contains(NormalizeText(c.Name)));
        }

        private static bool TryExtractNumericComparison(string normalizedQuestion, string originalQuestion, out NumericComparison comparison)
        {
            comparison = new NumericComparison();

            var field = ResolveNumericField(normalizedQuestion);
            if (field == NumericField.None)
            {
                return false;
            }

            var symbolMatch = Regex.Match(originalQuestion, "(>=|<=|>|<)\\s*(\\d+[\\d.,]*)", RegexOptions.IgnoreCase);
            if (symbolMatch.Success && TryParseIntWithSeparators(symbolMatch.Groups[2].Value, out var symbolValue))
            {
                comparison.Field = field;
                comparison.IsAbove = symbolMatch.Groups[1].Value == ">" || symbolMatch.Groups[1].Value == ">=";
                comparison.Value = symbolValue;
                return true;
            }

            var textMatch = Regex.Match(normalizedQuestion, "(tren|duoi|lon hon|nho hon)\\s*(\\d+[\\d.,]*)", RegexOptions.IgnoreCase);
            if (textMatch.Success && TryParseIntWithSeparators(textMatch.Groups[2].Value, out var textValue))
            {
                comparison.Field = field;
                comparison.IsAbove = textMatch.Groups[1].Value.Contains("tren") || textMatch.Groups[1].Value.Contains("lon hon");
                comparison.Value = textValue;
                return true;
            }

            return false;
        }

        private static bool TryParseIntWithSeparators(string raw, out int value)
        {
            value = 0;
            if (string.IsNullOrWhiteSpace(raw))
            {
                return false;
            }

            var digits = new string(raw.Where(char.IsDigit).ToArray());
            return int.TryParse(digits, out value);
        }

        private static NumericField ResolveNumericField(string normalizedQuestion)
        {
            if (StockKeywords.Any(keyword => normalizedQuestion.Contains(keyword)))
            {
                return NumericField.Stock;
            }

            if (SkuKeywords.Any(keyword => normalizedQuestion.Contains(keyword)))
            {
                return NumericField.Sku;
            }

            if (QtyRangeKeywords.Any(keyword => normalizedQuestion.Contains(keyword)))
            {
                return NumericField.Qty;
            }

            return NumericField.None;
        }

        private static bool TryParseSkuNumber(string sku, out int value)
        {
            value = 0;
            if (string.IsNullOrWhiteSpace(sku))
            {
                return false;
            }

            return int.TryParse(new string(sku.Where(char.IsDigit).ToArray()), out value);
        }

        private async Task<int?> ResolveCategoryIdAsync(string? categoryName)
        {
            if (string.IsNullOrWhiteSpace(categoryName))
            {
                return null;
            }

            var normalized = NormalizeText(categoryName);
            var category = await _context.Categories
                .AsNoTracking()
                .FirstOrDefaultAsync(c => !string.IsNullOrWhiteSpace(c.Name) && NormalizeText(c.Name) == normalized);

            return category?.Id;
        }

        private async Task<bool> DeleteProductByApiAsync(int id)
        {
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var endpoint = $"{baseUrl}/api/v1/products/{id}";
            var client = _httpClientFactory.CreateClient();

            try
            {
                using var response = await client.DeleteAsync(endpoint);
                return response.IsSuccessStatusCode;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to delete product via API");
                return false;
            }
        }

        private static bool IsQuantityIntent(string normalizedQuestion)
        {
            return QuantityKeywords.Any(keyword => normalizedQuestion.Contains(keyword));
        }

        private static IEnumerable<string> ExtractNameTokens(string normalizedQuestion)
        {
            var cleaned = normalizedQuestion;
            foreach (var phrase in QuantityKeywords)
            {
                cleaned = cleaned.Replace(phrase, " ");
            }

            foreach (var phrase in NameNoisePhrases)
            {
                cleaned = cleaned.Replace(phrase, " ");
            }

            return cleaned
                .Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Where(token => token.Length > 1 && !NoiseTokens.Contains(token));
        }

        private static int ScoreNameMatch(string normalizedProductName, IEnumerable<string> tokens)
        {
            var score = 0;
            foreach (var token in tokens)
            {
                if (normalizedProductName.Contains(token))
                {
                    score += 1;
                }
            }

            return score;
        }

        private static string NormalizeText(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }

            var normalized = value.Normalize(NormalizationForm.FormD);
            var builder = new StringBuilder(normalized.Length);

            foreach (var character in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
                {
                    builder.Append(character);
                }
            }

            return builder.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        }

        private static string NormalizeCode(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }

            var normalized = new string(value.Where(char.IsLetterOrDigit).ToArray());
            return normalized.ToUpperInvariant();
        }

        private static string? TryExtractSkuToken(string question)
        {
            var match = SkuRegex.Match(question);
            return match.Success ? match.Groups[1].Value.Trim() : null;
        }

        private static object BuildWidgetProduct(ProductLookupItem item, double score)
        {
            return new
            {
                id = item.Id,
                name = item.Name,
                price = item.Price,
                image = item.Image,
                description = item.Description,
                code = item.Code,
                category = item.CategoryName,
                material = item.Material,
                color = item.Color,
                stock = item.Stock,
                sku = item.SKU,
                qty = item.Qty,
                status = item.Status,
                score
            };
        }

        private sealed class ProductLookupItem
        {
            public int Id { get; set; }
            public string Name { get; set; } = string.Empty;
            public string Code { get; set; } = string.Empty;
            public string SKU { get; set; } = string.Empty;
            public string Description { get; set; } = string.Empty;
            public string Material { get; set; } = string.Empty;
            public string Color { get; set; } = string.Empty;
            public string Image { get; set; } = string.Empty;
            public decimal Price { get; set; }
            public int Qty { get; set; }
            public int Stock { get; set; }
            public string Status { get; set; } = string.Empty;
            public string CategoryName { get; set; } = string.Empty;
        }

        private sealed class ProductUpdateFields
        {
            public decimal? Price { get; set; }
            public int? Stock { get; set; }
            public int? Qty { get; set; }
            public string? Status { get; set; }

            public bool HasAny => Price.HasValue || Stock.HasValue || Qty.HasValue || !string.IsNullOrWhiteSpace(Status);
        }

        private sealed class ProductCreateFields
        {
            public string? Code { get; set; }
            public string? Name { get; set; }
            public decimal? Price { get; set; }
            public int? Stock { get; set; }
            public int? Qty { get; set; }
            public string? Sku { get; set; }
            public string? Status { get; set; }
            public string? Category { get; set; }
            public string? Material { get; set; }
            public string? Color { get; set; }
            public string? Dimensions { get; set; }
            public string? Description { get; set; }
            public string? Image { get; set; }

            public bool IsValid => !string.IsNullOrWhiteSpace(Code) && !string.IsNullOrWhiteSpace(Name) && Price.HasValue;
        }

        private sealed class CategoryLookup
        {
            public int Id { get; set; }
            public string Name { get; set; } = string.Empty;
        }

        private struct NumericComparison
        {
            public NumericField Field { get; set; }
            public bool IsAbove { get; set; }
            public int Value { get; set; }
        }

        private enum NumericField
        {
            None,
            Qty,
            Stock,
            Sku
        }

        private struct PriceComparison
        {
            public bool IsAbove { get; set; }
            public decimal Value { get; set; }
        }

        private sealed class AiSearchResponse
        {
            public bool Success { get; set; }
            public bool IsChitChat { get; set; }
            public string? Message { get; set; }
            public List<AiSearchItem>? Data { get; set; }
        }

        private sealed class AiSearchItem
        {
            public int Id { get; set; }
            public double Score { get; set; }
        }
    }

    public class AiChatRequest
    {
        public string? Question { get; set; }
    }
}