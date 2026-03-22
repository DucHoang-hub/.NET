using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class InvoiceController : Controller
    {
        public IActionResult Index()
        {
            return View("List");
        }

        public IActionResult List()
        {
            return View();
        }

        public IActionResult Detail(int id)
        {
            ViewData["InvoiceId"] = id;
            return View();
        }

        public IActionResult Add()
        {
            return View();
        }
    }
}
