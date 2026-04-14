using System.Globalization;
using System.Text;
using FrestLandingPage.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/search")]
    [ApiController]
    public class SearchApiController : ControllerBase
    {
        private const int MaxLimit = 20;
        private const int CandidateLimitPerSource = 8;

        private static readonly NavigationSuggestion[] NavigationSuggestions =
        {
            new("Dashboard Analytics", "Open analytics overview", "/Dashboard", "fas fa-chart-line", "dashboard analytics overview reports statistics"),
            new("Emails", "Open mailbox and conversations", "/Email", "fas fa-envelope", "email inbox sender subject message compose"),
            new("Calendar", "Open meetings and events", "/Calendar", "fas fa-calendar-alt", "calendar event meeting schedule appointment"),
            new("Kanban", "Open project board", "/Kanban", "fas fa-columns", "kanban task board sprint issue"),
            new("Products", "Open product list", "/Shop/ProductList", "fas fa-box", "product catalog sku code description material color"),
            new("Invoices", "Open invoice list", "/Invoice", "fas fa-file-invoice-dollar", "invoice billing payment due customer"),
            new("Users", "Open user directory", "/User", "fas fa-users", "user account profile role company department"),
            new("Logistics Dashboard", "Open shipments dashboard", "/Logistics/Dashboard", "fas fa-truck-fast", "logistics shipment delivery tracking route status"),
            new("Fleet", "Open fleet and vehicles", "/Logistics/Fleet", "fas fa-truck", "fleet vehicle truck route location destination")
        };

        private readonly ApplicationDbContext _context;

        public SearchApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("suggestions")]
        public async Task<IActionResult> GetSuggestions(
            [FromQuery(Name = "q")] string? query,
            [FromQuery] int limit = 10)
        {
            var keyword = (query ?? string.Empty).Trim();
            if (keyword.Length == 0)
            {
                return Ok(new
                {
                    query = string.Empty,
                    count = 0,
                    results = Array.Empty<object>()
                });
            }

            limit = Math.Clamp(limit, 1, MaxLimit);
            var normalizedQuery = NormalizeKeyword(keyword);
            var tokens = normalizedQuery
                .Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            var suggestions = new List<SearchSuggestion>();
            suggestions.AddRange(BuildNavigationSuggestions());

            await AddProductSuggestionsAsync(keyword, suggestions);
            await AddUserSuggestionsAsync(keyword, suggestions);
            await AddInvoiceSuggestionsAsync(keyword, suggestions);
            await AddEmailSuggestionsAsync(keyword, suggestions);
            await AddShipmentSuggestionsAsync(keyword, suggestions);
            await AddVehicleSuggestionsAsync(keyword, suggestions);
            await AddKanbanSuggestionsAsync(keyword, suggestions);
            await AddCalendarSuggestionsAsync(keyword, suggestions);

            foreach (var suggestion in suggestions)
            {
                suggestion.Score = CalculateScore(suggestion, normalizedQuery, tokens);
            }

            var finalResults = suggestions
                .Where(s => s.Score > 0)
                .GroupBy(s => $"{s.Type}|{s.Title}|{s.Url}", StringComparer.OrdinalIgnoreCase)
                .Select(group => group.OrderByDescending(item => item.Score).First())
                .OrderByDescending(s => s.Score)
                .ThenBy(s => s.Type)
                .ThenBy(s => s.Title)
                .Take(limit)
                .Select(s => new
                {
                    type = s.Type,
                    title = s.Title,
                    subtitle = s.Subtitle,
                    url = s.Url,
                    icon = s.Icon,
                    score = s.Score
                })
                .ToList();

            return Ok(new
            {
                query = keyword,
                count = finalResults.Count,
                results = finalResults
            });
        }

        private static IEnumerable<SearchSuggestion> BuildNavigationSuggestions()
        {
            foreach (var navigation in NavigationSuggestions)
            {
                yield return new SearchSuggestion
                {
                    Type = "Navigate",
                    Title = navigation.Title,
                    Subtitle = navigation.Subtitle,
                    Url = navigation.Url,
                    Icon = navigation.Icon,
                    SearchText = navigation.SearchText
                };
            }
        }

        private async Task AddProductSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var products = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Where(p =>
                    p.Name.Contains(keyword) ||
                    p.Code.Contains(keyword) ||
                    p.Description.Contains(keyword) ||
                    p.Material.Contains(keyword) ||
                    p.Color.Contains(keyword) ||
                    p.SKU.Contains(keyword))
                .OrderByDescending(p => p.UpdatedAt ?? p.CreatedAt)
                .Take(CandidateLimitPerSource)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Code,
                    p.Description,
                    CategoryName = p.Category != null ? p.Category.Name : "Uncategorized",
                    p.Status
                })
                .ToListAsync();

            foreach (var product in products)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Product",
                    Title = $"{product.Name} ({product.Code})",
                    Subtitle = $"{product.CategoryName} | Status: {product.Status}",
                    Url = "/Shop/ProductList",
                    Icon = "fas fa-box",
                    SearchText = string.Join(' ', product.Name, product.Code, product.Description, product.CategoryName, product.Status)
                });
            }
        }

        private async Task AddUserSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var users = await _context.Users
                .AsNoTracking()
                .Include(u => u.Role)
                .Where(u =>
                    u.Username.Contains(keyword) ||
                    u.Email.Contains(keyword) ||
                    (u.FullName != null && u.FullName.Contains(keyword)) ||
                    (u.Company != null && u.Company.Contains(keyword)) ||
                    (u.Department != null && u.Department.Contains(keyword)) ||
                    (u.JobTitle != null && u.JobTitle.Contains(keyword)))
                .OrderByDescending(u => u.CreatedAt)
                .Take(CandidateLimitPerSource)
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.FullName,
                    u.Company,
                    u.Department,
                    u.JobTitle,
                    RoleName = u.Role != null ? u.Role.Name : "No role"
                })
                .ToListAsync();

            foreach (var user in users)
            {
                var displayName = !string.IsNullOrWhiteSpace(user.FullName)
                    ? user.FullName
                    : user.Username;

                suggestions.Add(new SearchSuggestion
                {
                    Type = "User",
                    Title = displayName,
                    Subtitle = $"{user.Email} | {user.RoleName}",
                    Url = "/User",
                    Icon = "fas fa-user",
                    SearchText = string.Join(' ', user.Username, user.Email, user.FullName ?? string.Empty, user.Company ?? string.Empty, user.Department ?? string.Empty, user.JobTitle ?? string.Empty, user.RoleName)
                });
            }
        }

        private async Task AddInvoiceSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var invoices = await _context.Invoices
                .AsNoTracking()
                .Include(i => i.Customer)
                .Where(i =>
                    i.InvoiceNumber.Contains(keyword) ||
                    i.Status.Contains(keyword) ||
                    (i.Notes != null && i.Notes.Contains(keyword)) ||
                    (i.Customer.FullName != null && i.Customer.FullName.Contains(keyword)) ||
                    i.Customer.Username.Contains(keyword) ||
                    i.Customer.Email.Contains(keyword))
                .OrderByDescending(i => i.IssuedDate)
                .Take(CandidateLimitPerSource)
                .Select(i => new
                {
                    i.Id,
                    i.InvoiceNumber,
                    i.Status,
                    i.Total,
                    i.Notes,
                    CustomerName = i.Customer.FullName ?? i.Customer.Username
                })
                .ToListAsync();

            foreach (var invoice in invoices)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Invoice",
                    Title = $"Invoice {invoice.InvoiceNumber}",
                    Subtitle = $"{invoice.CustomerName} | {invoice.Status} | Total: {invoice.Total:0.##}",
                    Url = $"/Invoice/Detail/{invoice.Id}",
                    Icon = "fas fa-file-invoice-dollar",
                    SearchText = string.Join(' ', invoice.InvoiceNumber, invoice.CustomerName, invoice.Status, invoice.Notes ?? string.Empty, invoice.Total.ToString(CultureInfo.InvariantCulture))
                });
            }
        }

        private async Task AddEmailSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var emails = await _context.Emails
                .AsNoTracking()
                .Where(e =>
                    e.Subject.Contains(keyword) ||
                    e.Sender.Contains(keyword) ||
                    e.SenderEmail.Contains(keyword) ||
                    e.Preview.Contains(keyword) ||
                    e.Body.Contains(keyword))
                .OrderByDescending(e => e.Date)
                .Take(CandidateLimitPerSource)
                .Select(e => new
                {
                    e.Id,
                    e.Subject,
                    e.Sender,
                    e.SenderEmail,
                    e.Folder,
                    e.Preview
                })
                .ToListAsync();

            foreach (var email in emails)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Email",
                    Title = email.Subject,
                    Subtitle = $"{email.Sender} <{email.SenderEmail}> | Folder: {email.Folder}",
                    Url = "/Email",
                    Icon = "fas fa-envelope",
                    SearchText = string.Join(' ', email.Subject, email.Sender, email.SenderEmail, email.Preview, email.Folder)
                });
            }
        }

        private async Task AddShipmentSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var shipments = await _context.Shipments
                .AsNoTracking()
                .Where(s =>
                    s.ShipmentId.Contains(keyword) ||
                    s.Description.Contains(keyword) ||
                    (s.Origin != null && s.Origin.Contains(keyword)) ||
                    (s.Destination != null && s.Destination.Contains(keyword)) ||
                    (s.Status != null && s.Status.Contains(keyword)))
                .OrderByDescending(s => s.CreatedAt)
                .Take(CandidateLimitPerSource)
                .Select(s => new
                {
                    s.Id,
                    s.ShipmentId,
                    s.Description,
                    s.Origin,
                    s.Destination,
                    s.Status
                })
                .ToListAsync();

            foreach (var shipment in shipments)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Shipment",
                    Title = $"Shipment {shipment.ShipmentId}",
                    Subtitle = $"{shipment.Origin ?? "N/A"} -> {shipment.Destination ?? "N/A"} | {shipment.Status ?? "Unknown"}",
                    Url = "/Logistics/Dashboard",
                    Icon = "fas fa-truck-fast",
                    SearchText = string.Join(' ', shipment.ShipmentId, shipment.Description, shipment.Origin ?? string.Empty, shipment.Destination ?? string.Empty, shipment.Status ?? string.Empty)
                });
            }
        }

        private async Task AddVehicleSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var vehicles = await _context.Vehicles
                .AsNoTracking()
                .Where(v =>
                    v.VehicleId.Contains(keyword) ||
                    v.Name.Contains(keyword) ||
                    (v.Location != null && v.Location.Contains(keyword)) ||
                    (v.DestLocation != null && v.DestLocation.Contains(keyword)) ||
                    (v.StartingRoute != null && v.StartingRoute.Contains(keyword)) ||
                    (v.EndingRoute != null && v.EndingRoute.Contains(keyword)) ||
                    (v.Status != null && v.Status.Contains(keyword)))
                .OrderByDescending(v => v.UpdatedAt ?? v.CreatedAt)
                .Take(CandidateLimitPerSource)
                .Select(v => new
                {
                    v.Id,
                    v.VehicleId,
                    v.Name,
                    v.Location,
                    v.DestLocation,
                    v.Status,
                    v.StartingRoute,
                    v.EndingRoute
                })
                .ToListAsync();

            foreach (var vehicle in vehicles)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Vehicle",
                    Title = $"{vehicle.VehicleId} - {vehicle.Name}",
                    Subtitle = $"{vehicle.Location ?? "Unknown"} -> {vehicle.DestLocation ?? "N/A"} | {vehicle.Status ?? "Unknown"}",
                    Url = "/Logistics/Fleet",
                    Icon = "fas fa-truck",
                    SearchText = string.Join(' ', vehicle.VehicleId, vehicle.Name, vehicle.Location ?? string.Empty, vehicle.DestLocation ?? string.Empty, vehicle.StartingRoute ?? string.Empty, vehicle.EndingRoute ?? string.Empty, vehicle.Status ?? string.Empty)
                });
            }
        }

        private async Task AddKanbanSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var tasks = await _context.KanbanTasks
                .AsNoTracking()
                .Include(k => k.Column)
                .Where(k =>
                    k.Title.Contains(keyword) ||
                    k.Description.Contains(keyword) ||
                    k.Label.Contains(keyword) ||
                    (k.Column != null && k.Column.Title.Contains(keyword)))
                .OrderByDescending(k => k.UpdatedAt ?? k.CreatedAt)
                .Take(CandidateLimitPerSource)
                .Select(k => new
                {
                    k.Id,
                    k.Title,
                    k.Description,
                    k.Label,
                    ColumnName = k.Column != null ? k.Column.Title : "Backlog"
                })
                .ToListAsync();

            foreach (var task in tasks)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Kanban",
                    Title = task.Title,
                    Subtitle = $"{task.ColumnName} | Label: {task.Label}",
                    Url = "/Kanban",
                    Icon = "fas fa-columns",
                    SearchText = string.Join(' ', task.Title, task.Description, task.Label, task.ColumnName)
                });
            }
        }

        private async Task AddCalendarSuggestionsAsync(string keyword, ICollection<SearchSuggestion> suggestions)
        {
            var events = await _context.CalendarEvents
                .AsNoTracking()
                .Where(e =>
                    e.Title.Contains(keyword) ||
                    e.Label.Contains(keyword) ||
                    (e.Location != null && e.Location.Contains(keyword)) ||
                    (e.Description != null && e.Description.Contains(keyword)))
                .OrderByDescending(e => e.StartDate)
                .Take(CandidateLimitPerSource)
                .Select(e => new
                {
                    e.Id,
                    e.Title,
                    e.Label,
                    e.Location,
                    e.Description,
                    e.StartDate
                })
                .ToListAsync();

            foreach (var calendarEvent in events)
            {
                suggestions.Add(new SearchSuggestion
                {
                    Type = "Calendar",
                    Title = calendarEvent.Title,
                    Subtitle = $"{calendarEvent.Label} | {calendarEvent.StartDate:dd MMM yyyy} | {calendarEvent.Location ?? "No location"}",
                    Url = "/Calendar",
                    Icon = "fas fa-calendar-alt",
                    SearchText = string.Join(' ', calendarEvent.Title, calendarEvent.Label, calendarEvent.Location ?? string.Empty, calendarEvent.Description ?? string.Empty)
                });
            }
        }

        private static int CalculateScore(SearchSuggestion suggestion, string normalizedQuery, string[] tokens)
        {
            if (normalizedQuery.Length == 0)
            {
                return 0;
            }

            var title = NormalizeKeyword(suggestion.Title);
            var subtitle = NormalizeKeyword(suggestion.Subtitle);
            var blob = NormalizeKeyword($"{suggestion.Title} {suggestion.Subtitle} {suggestion.SearchText}");

            var score = 0;

            if (title.Equals(normalizedQuery, StringComparison.Ordinal))
            {
                score += 120;
            }

            if (title.StartsWith(normalizedQuery, StringComparison.Ordinal))
            {
                score += 80;
            }

            if (title.Contains(normalizedQuery, StringComparison.Ordinal))
            {
                score += 50;
            }

            if (subtitle.Contains(normalizedQuery, StringComparison.Ordinal))
            {
                score += 25;
            }

            if (blob.Contains(normalizedQuery, StringComparison.Ordinal))
            {
                score += 20;
            }

            foreach (var token in tokens)
            {
                if (token.Length < 2)
                {
                    continue;
                }

                if (title.Contains(token, StringComparison.Ordinal))
                {
                    score += 15;
                    continue;
                }

                if (blob.Contains(token, StringComparison.Ordinal))
                {
                    score += 8;
                }
            }

            if (score == 0)
            {
                return 0;
            }

            score += suggestion.Type switch
            {
                "Navigate" => 12,
                "Product" => 8,
                "Invoice" => 8,
                _ => 5
            };

            return score;
        }

        private static string NormalizeKeyword(string? text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return string.Empty;
            }

            var normalized = text
                .Trim()
                .ToLowerInvariant()
                .Normalize(NormalizationForm.FormD);

            var builder = new StringBuilder(normalized.Length);
            var previousWasSpace = false;

            foreach (var character in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(character) == UnicodeCategory.NonSpacingMark)
                {
                    continue;
                }

                if (char.IsWhiteSpace(character))
                {
                    if (!previousWasSpace)
                    {
                        builder.Append(' ');
                        previousWasSpace = true;
                    }

                    continue;
                }

                previousWasSpace = false;
                builder.Append(character);
            }

            return builder
                .ToString()
                .Trim()
                .Normalize(NormalizationForm.FormC);
        }

        private sealed class SearchSuggestion
        {
            public string Type { get; set; } = string.Empty;
            public string Title { get; set; } = string.Empty;
            public string Subtitle { get; set; } = string.Empty;
            public string Url { get; set; } = string.Empty;
            public string Icon { get; set; } = string.Empty;
            public string SearchText { get; set; } = string.Empty;
            public int Score { get; set; }
        }

        private sealed record NavigationSuggestion(
            string Title,
            string Subtitle,
            string Url,
            string Icon,
            string SearchText);
    }
}