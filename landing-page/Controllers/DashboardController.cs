using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class DashboardController : Controller
    {
        public IActionResult Index()
        {
            ViewBag.PageTitle = "Dashboard";
            ViewBag.Breadcrumb = new List<dynamic>
            {
                new { Text = "Home", Url = "/" },
                new { Text = "Dashboard", Url = (string?)null }
            };
            return View();
        }
    }
}
