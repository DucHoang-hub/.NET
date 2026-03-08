using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class KanbanController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Kanban";
            return View();
        }
    }
}
