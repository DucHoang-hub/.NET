using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers
{
    public class LogisticsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public LogisticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Dashboard()
        {
            return View();
        }

        public IActionResult Fleet()
        {
            return View();
        }

        // API Endpoints for Vehicles
        [HttpGet]
        public async Task<IActionResult> GetVehicles()
        {
            var vehicles = await _context.Vehicles.ToListAsync();
            return Json(vehicles);
        }

        [HttpGet]
        public async Task<IActionResult> GetVehicle(int id)
        {
            var vehicle = await _context.Vehicles.FindAsync(id);
            if (vehicle == null)
                return NotFound();
            return Json(vehicle);
        }

        [HttpPost]
        public async Task<IActionResult> CreateVehicle([FromBody] Vehicle vehicle)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            _context.Vehicles.Add(vehicle);
            await _context.SaveChangesAsync();
            return Json(vehicle);
        }

        [HttpPut]
        public async Task<IActionResult> UpdateVehicle(int id, [FromBody] Vehicle vehicle)
        {
            if (id != vehicle.Id)
                return BadRequest();

            vehicle.UpdatedAt = DateTime.Now;
            _context.Entry(vehicle).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Vehicles.AnyAsync(v => v.Id == id))
                    return NotFound();
                throw;
            }

            return Json(vehicle);
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteVehicle(int id)
        {
            var vehicle = await _context.Vehicles.FindAsync(id);
            if (vehicle == null)
                return NotFound();

            _context.Vehicles.Remove(vehicle);
            await _context.SaveChangesAsync();
            return Ok();
        }

        // API Endpoints for Shipments
        [HttpGet]
        public async Task<IActionResult> GetShipments()
        {
            var shipments = await _context.Shipments.ToListAsync();
            return Json(shipments);
        }

        [HttpGet]
        public async Task<IActionResult> GetShipment(int id)
        {
            var shipment = await _context.Shipments.FindAsync(id);
            if (shipment == null)
                return NotFound();
            return Json(shipment);
        }

        [HttpPost]
        public async Task<IActionResult> CreateShipment([FromBody] Shipment shipment)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            _context.Shipments.Add(shipment);
            await _context.SaveChangesAsync();
            return Json(shipment);
        }

        [HttpPut]
        public async Task<IActionResult> UpdateShipment(int id, [FromBody] Shipment shipment)
        {
            if (id != shipment.Id)
                return BadRequest();

            _context.Entry(shipment).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Shipments.AnyAsync(s => s.Id == id))
                    return NotFound();
                throw;
            }

            return Json(shipment);
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteShipment(int id)
        {
            var shipment = await _context.Shipments.FindAsync(id);
            if (shipment == null)
                return NotFound();

            _context.Shipments.Remove(shipment);
            await _context.SaveChangesAsync();
            return Ok();
        }

        // Dashboard Statistics
        [HttpGet]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = new
            {
                TotalShipments = await _context.Shipments.CountAsync(),
                OnRoute = await _context.Vehicles.CountAsync(v => v.Status == "Đang vận chuyển"),
                Delivered = await _context.Shipments.CountAsync(s => s.Status == "Đã giao hàng"),
                TotalVehicles = await _context.Vehicles.CountAsync(),
                Loading = await _context.Vehicles.CountAsync(v => v.Status == "Đang tải hàng"),
                Unloading = await _context.Vehicles.CountAsync(v => v.Status == "Đang dỡ hàng"),
                Waiting = await _context.Vehicles.CountAsync(v => v.Status == "Đang chờ")
            };
            return Json(stats);
        }
    }
}
