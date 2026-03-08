using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class EmailController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Email";
            return View();
        }
    }
}
