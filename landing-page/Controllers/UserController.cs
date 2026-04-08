using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class UserController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "User List";
            return View();
        }
    }
}
