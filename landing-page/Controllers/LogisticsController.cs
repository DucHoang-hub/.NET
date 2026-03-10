using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class LogisticsController : Controller
    {
        public IActionResult Dashboard()
        {
            return View();
        }

        public IActionResult Fleet()
        {
            return View();
        }
    }
}
