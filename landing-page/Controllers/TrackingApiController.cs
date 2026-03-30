using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    /// <summary>
    /// Tracking API Controller - trả về tọa độ xe theo thời gian thực (giả lập).
    /// [PRODUCTION] Thay thế logic bên dưới bằng:
    ///   - Đọc tọa độ từ database (GPS device đẩy lên)
    ///   - Hoặc forward từ WebSocket hub (SignalR)
    /// </summary>
    [Route("api/tracking")]
    [ApiController]
    public class TrackingApiController : ControllerBase
    {
        // In-memory simulation store (thay bằng DB/cache trong production)
        private static readonly Dictionary<string, VehiclePosition> _positions = new()
        {
            ["VN-342808"] = new VehiclePosition { Lat = 21.0285, Lng = 105.8542, Speed = 52, Status = "on-route" },
            ["VN-954784"] = new VehiclePosition { Lat = 20.4464, Lng = 106.3369, Speed = 0,  Status = "loading"  },
            ["VN-342809"] = new VehiclePosition { Lat = 21.2819, Lng = 105.2281, Speed = 48, Status = "on-route" },
            ["VN-745621"] = new VehiclePosition { Lat = 21.1861, Lng = 106.0763, Speed = 0,  Status = "unloading"},
            ["VN-231456"] = new VehiclePosition { Lat = 21.0285, Lng = 105.8542, Speed = 0,  Status = "waiting"  },
            ["VN-889234"] = new VehiclePosition { Lat = 21.2819, Lng = 105.2281, Speed = 55, Status = "on-route" },
        };

        private static readonly Random _rng = new();

        /// <summary>
        /// GET /api/tracking/vehicles/{id}/position
        /// Trả về tọa độ mới nhất của một xe cụ thể.
        /// </summary>
        [HttpGet("vehicles/{vehicleId}/position")]
        public IActionResult GetPosition(string vehicleId)
        {
            if (!_positions.TryGetValue(vehicleId, out var pos))
                return NotFound(new { error = $"Vehicle {vehicleId} not found" });

            // [DEMO] Giả lập di chuyển xe đang vận chuyển
            if (pos.Status == "on-route")
            {
                pos.Lat += (_rng.NextDouble() - 0.48) * 0.008;
                pos.Lng += (_rng.NextDouble() - 0.45) * 0.008;
                pos.Speed = 40 + _rng.NextDouble() * 25;
                pos.UpdatedAt = DateTime.UtcNow;
            }

            return Ok(new
            {
                vehicleId,
                lat       = pos.Lat,
                lng       = pos.Lng,
                speed     = Math.Round(pos.Speed, 1),
                status    = pos.Status,
                updatedAt = pos.UpdatedAt
            });
        }

        /// <summary>
        /// GET /api/tracking/vehicles
        /// Trả về tọa độ tất cả xe (batch update cho dashboard).
        /// </summary>
        [HttpGet("vehicles")]
        public IActionResult GetAllPositions()
        {
            var result = _positions.Select(kv =>
            {
                var pos = kv.Value;
                if (pos.Status == "on-route")
                {
                    pos.Lat += (_rng.NextDouble() - 0.48) * 0.006;
                    pos.Lng += (_rng.NextDouble() - 0.45) * 0.006;
                    pos.Speed = 40 + _rng.NextDouble() * 25;
                }
                return new
                {
                    vehicleId = kv.Key,
                    lat  = pos.Lat,
                    lng  = pos.Lng,
                    speed    = Math.Round(pos.Speed, 1),
                    status   = pos.Status,
                    updatedAt = pos.UpdatedAt
                };
            });

            return Ok(result);
        }
    }

    public class VehiclePosition
    {
        public double Lat { get; set; }
        public double Lng { get; set; }
        public double Speed { get; set; }
        public string Status { get; set; } = "";
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
