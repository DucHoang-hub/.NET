using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class AccountController : Controller
    {
        // GET: /Account/Login
        public IActionResult Login()
        {
            return View();
        }

        // POST: /Account/Login
        [HttpPost]
        public IActionResult Login(string email, string password, bool rememberMe)
        {
            // TODO: Implement actual login logic
            TempData["Success"] = "Login successful!";
            return RedirectToAction("Index", "Dashboard");
        }

        // GET: /Account/Register
        public IActionResult Register()
        {
            return View();
        }

        // POST: /Account/Register
        [HttpPost]
        public IActionResult Register(string username, string email, string password)
        {
            // TODO: Implement actual registration logic
            TempData["Success"] = "Account created successfully!";
            return RedirectToAction("Login");
        }

        // GET: /Account/ForgotPassword
        public IActionResult ForgotPassword()
        {
            return View();
        }

        // POST: /Account/ForgotPassword
        [HttpPost]
        public IActionResult ForgotPassword(string email)
        {
            // TODO: Implement actual forgot password logic (send email)
            return RedirectToAction("ResetPassword", new { email = email });
        }

        // GET: /Account/ResetPassword
        public IActionResult ResetPassword(string email)
        {
            ViewBag.Email = email ?? "john.doe@email.com";
            return View();
        }

        // POST: /Account/ResetPassword
        [HttpPost]
        public IActionResult ResetPassword(string email, string newPassword, string confirmPassword)
        {
            // TODO: Implement actual reset password logic
            if (newPassword != confirmPassword)
            {
                ViewBag.Error = "Passwords do not match!";
                ViewBag.Email = email;
                return View();
            }

            TempData["Success"] = "Password has been reset successfully!";
            return RedirectToAction("Login");
        }
    }
}
