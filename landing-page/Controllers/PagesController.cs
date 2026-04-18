using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.ViewModels;
using System.Security.Claims;

namespace FrestLandingPage.Controllers
{
    public class PagesController : Controller
    {
        private readonly ApplicationDbContext _context;

        public PagesController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> AccountSettings()
        {
            ViewData["Title"] = "Account Settings";

            // Get logged-in user ID from claims
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                // Not logged in — redirect to login
                return RedirectToAction("Login", "Account");
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Addresses)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
            {
                return RedirectToAction("Login", "Account");
            }

            // Split FullName into FirstName / LastName
            var nameParts = (user.FullName ?? user.Username).Split(' ', 2);
            var firstName = nameParts.Length > 0 ? nameParts[0] : "";
            var lastName = nameParts.Length > 1 ? nameParts[1] : "";

            // Get primary address
            var address = user.Addresses?.FirstOrDefault(a => a.IsDefault) 
                          ?? user.Addresses?.FirstOrDefault();

            var viewModel = new AccountSettingsViewModel
            {
                Id = user.Id,
                Username = user.Username,
                FirstName = firstName,
                LastName = lastName,
                Email = user.Email,
                Phone = user.Phone,
                AvatarUrl = user.AvatarUrl,
                Company = user.Company,
                Country = user.Country,
                Plan = user.Plan,
                Billing = user.Billing,
                Status = user.Status,
                RoleName = user.Role?.Name,
                Address = address?.Street,
                City = address?.City,
                State = address?.State,
                PostalCode = address?.PostalCode
            };

            return View(viewModel);
        }

        [HttpPost]
        public async Task<IActionResult> AccountSettings(AccountSettingsViewModel model)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return RedirectToAction("Login", "Account");
            }

            var user = await _context.Users
                .Include(u => u.Addresses)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
            {
                return RedirectToAction("Login", "Account");
            }

            // Update user fields
            user.FullName = $"{model.FirstName} {model.LastName}".Trim();
            user.Email = model.Email;
            user.Phone = model.Phone;
            user.Company = model.Company;
            user.Country = model.Country;
            user.UpdatedAt = DateTime.UtcNow;

            // Update or create address
            var address = user.Addresses?.FirstOrDefault(a => a.IsDefault)
                          ?? user.Addresses?.FirstOrDefault();

            if (address != null)
            {
                address.Street = model.Address;
                address.City = model.City;
                address.State = model.State;
                address.PostalCode = model.PostalCode;
                address.Country = model.Country ?? "Vietnam";
            }
            else if (!string.IsNullOrEmpty(model.Address))
            {
                _context.Addresses.Add(new Models.Address
                {
                    UserId = user.Id,
                    Street = model.Address,
                    City = model.City,
                    State = model.State,
                    PostalCode = model.PostalCode,
                    Country = model.Country ?? "Vietnam",
                    IsDefault = true
                });
            }

            await _context.SaveChangesAsync();

            TempData["Success"] = "Account settings updated successfully!";
            return RedirectToAction("AccountSettings");
        }

        public IActionResult FAQ()
        {
            ViewData["Title"] = "FAQ";
            return View();
        }
    }
}
