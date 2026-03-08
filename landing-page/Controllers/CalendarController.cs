using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class CalendarController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Calendar";
            return View();
        }
    }
}
