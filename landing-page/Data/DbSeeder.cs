using FrestLandingPage.Models;
using Microsoft.EntityFrameworkCore;
using System.Text;

namespace FrestLandingPage.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            try
            {
                // Seed Vehicles if empty
                if (!await context.Vehicles.AnyAsync())
                {
                    var vehicles = new List<Vehicle>
                    {
                        new Vehicle
                        {
                            VehicleId = "VN-342808",
                            Name = "Scania 2021",
                            Latitude = 21.0285,
                            Longitude = 105.8542,
                            DestLatitude = 20.4464,
                            DestLongitude = 106.3369,
                            DestLocation = "Thái Bình",
                            Location = "Hà Nội",
                            StartingRoute = "Hà Nội",
                            EndingRoute = "Thái Bình",
                            Status = "Đang vận chuyển",
                            Progress = 72
                        },
                        new Vehicle
                        {
                            VehicleId = "VN-954784",
                            Name = "Volvo 2019",
                            Latitude = 20.4464,
                            Longitude = 106.3369,
                            DestLatitude = 21.2819,
                            DestLongitude = 105.2281,
                            DestLocation = "Phú Thọ",
                            Location = "Thái Bình",
                            StartingRoute = "Thái Bình",
                            EndingRoute = "Phú Thọ",
                            Status = "Đang tải hàng",
                            Progress = 15
                        },
                        new Vehicle
                        {
                            VehicleId = "VN-342809",
                            Name = "Mercedes 2022",
                            Latitude = 21.2819,
                            Longitude = 105.2281,
                            DestLatitude = 21.1861,
                            DestLongitude = 106.0763,
                            DestLocation = "Bắc Ninh",
                            Location = "Phú Thọ",
                            StartingRoute = "Phú Thọ",
                            EndingRoute = "Bắc Ninh",
                            Status = "Đang vận chuyển",
                            Progress = 58
                        },
                        new Vehicle
                        {
                            VehicleId = "VN-745621",
                            Name = "MAN 2020",
                            Latitude = 21.1861,
                            Longitude = 106.0763,
                            DestLatitude = 21.0285,
                            DestLongitude = 105.8542,
                            DestLocation = "Hà Nội",
                            Location = "Bắc Ninh",
                            StartingRoute = "Bắc Ninh",
                            EndingRoute = "Hà Nội",
                            Status = "Đang dỡ hàng",
                            Progress = 92
                        },
                        new Vehicle
                        {
                            VehicleId = "VN-231456",
                            Name = "Iveco 2021",
                            Latitude = 21.0195,
                            Longitude = 105.8632,
                            DestLatitude = 20.4464,
                            DestLongitude = 106.3369,
                            DestLocation = "Thái Bình",
                            Location = "Hà Nội",
                            StartingRoute = "Hà Nội",
                            EndingRoute = "Thái Bình",
                            Status = "Đang chờ",
                            Progress = 0
                        },
                        new Vehicle
                        {
                            VehicleId = "VN-889234",
                            Name = "DAF 2023",
                            Latitude = 21.2750,
                            Longitude = 105.2350,
                            DestLatitude = 21.1861,
                            DestLongitude = 106.0763,
                            DestLocation = "Bắc Ninh",
                            Location = "Phú Thọ",
                            StartingRoute = "Phú Thọ",
                            EndingRoute = "Bắc Ninh",
                            Status = "Đang vận chuyển",
                            Progress = 45
                        }
                    };

                    await context.Vehicles.AddRangeAsync(vehicles);
                    await context.SaveChangesAsync();
                    Console.WriteLine("✅ Vehicles seeded successfully!");
                }

                // Seed Shipments if empty
                if (!await context.Shipments.AnyAsync())
                {
                    var shipments = new List<Shipment>
                    {
                        new Shipment
                        {
                            ShipmentId = "SH-001",
                            Description = "Điện tử tiêu dùng",
                            Origin = "Hà Nội",
                            Destination = "Thái Bình",
                            Status = "Đang vận chuyển",
                            Value = 15000,
                            ShipmentDate = DateTime.Now.AddDays(-2)
                        },
                        new Shipment
                        {
                            ShipmentId = "SH-002",
                            Description = "Thiết bị y tế",
                            Origin = "Thái Bình",
                            Destination = "Phú Thọ",
                            Status = "Đang chờ",
                            Value = 28000,
                            ShipmentDate = DateTime.Now.AddDays(-1)
                        },
                        new Shipment
                        {
                            ShipmentId = "SH-003",
                            Description = "Hàng may mặc",
                            Origin = "Phú Thọ",
                            Destination = "Bắc Ninh",
                            Status = "Đang vận chuyển",
                            Value = 12500,
                            ShipmentDate = DateTime.Now.AddDays(-3)
                        },
                        new Shipment
                        {
                            ShipmentId = "SH-004",
                            Description = "Thực phẩm đông lạnh",
                            Origin = "Bắc Ninh",
                            Destination = "Hà Nội",
                            Status = "Đã giao hàng",
                            Value = 8900,
                            ShipmentDate = DateTime.Now.AddDays(-5),
                            DeliveryDate = DateTime.Now.AddDays(-1)
                        }
                    };

                    await context.Shipments.AddRangeAsync(shipments);
                    await context.SaveChangesAsync();
                    Console.WriteLine("✅ Shipments seeded successfully!");
                }

                await RepairLogisticsTextEncodingAsync(context);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"⚠️ Seeding skipped or partial: {ex.Message}");
            }
        }

        private static async Task RepairLogisticsTextEncodingAsync(ApplicationDbContext context)
        {
            var hasChanges = false;

            var vehicles = await context.Vehicles.ToListAsync();
            foreach (var vehicle in vehicles)
            {
                hasChanges |= NormalizeVehicleText(vehicle);
            }

            var shipments = await context.Shipments.ToListAsync();
            foreach (var shipment in shipments)
            {
                hasChanges |= NormalizeShipmentText(shipment);
            }

            if (hasChanges)
            {
                await context.SaveChangesAsync();
                Console.WriteLine("✅ Logistics text encoding repaired.");
            }
        }

        private static bool NormalizeVehicleText(Vehicle vehicle)
        {
            var changed = false;

            changed |= AssignNormalizedIfChanged(vehicle.Location, normalized => vehicle.Location = normalized);
            changed |= AssignNormalizedIfChanged(vehicle.StartingRoute, normalized => vehicle.StartingRoute = normalized);
            changed |= AssignNormalizedIfChanged(vehicle.EndingRoute, normalized => vehicle.EndingRoute = normalized);
            changed |= AssignNormalizedIfChanged(vehicle.DestLocation, normalized => vehicle.DestLocation = normalized);
            changed |= AssignNormalizedIfChanged(vehicle.Status, normalized => vehicle.Status = normalized);

            if (changed)
            {
                vehicle.UpdatedAt = DateTime.UtcNow;
            }

            return changed;
        }

        private static bool NormalizeShipmentText(Shipment shipment)
        {
            var changed = false;

            changed |= AssignNormalizedIfChanged(shipment.Description, normalized => shipment.Description = normalized);
            changed |= AssignNormalizedIfChanged(shipment.Origin, normalized => shipment.Origin = normalized);
            changed |= AssignNormalizedIfChanged(shipment.Destination, normalized => shipment.Destination = normalized);
            changed |= AssignNormalizedIfChanged(shipment.Status, normalized => shipment.Status = normalized);

            return changed;
        }

        private static bool AssignNormalizedIfChanged(string value, Action<string> assign)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return false;
            }

            var normalized = FixMojibakeText(value);
            if (string.Equals(value, normalized, StringComparison.Ordinal))
            {
                return false;
            }

            assign(normalized);
            return true;
        }

        private static string FixMojibakeText(string input)
        {
            if (!LooksLikeMojibake(input))
            {
                return input;
            }

            try
            {
                var latin1Bytes = Encoding.GetEncoding("ISO-8859-1").GetBytes(input);
                var decoded = Encoding.UTF8.GetString(latin1Bytes);

                if (!string.IsNullOrWhiteSpace(decoded) && !LooksLikeMojibake(decoded))
                {
                    return decoded;
                }
            }
            catch
            {
                // Keep original text if decode fails.
            }

            return input;
        }

        private static bool LooksLikeMojibake(string text)
        {
            return text.Contains("Ã", StringComparison.Ordinal)
                || text.Contains("á»", StringComparison.Ordinal)
                || text.Contains("Ä", StringComparison.Ordinal)
                || text.Contains("Â", StringComparison.Ordinal)
                || text.Contains("Æ", StringComparison.Ordinal)
                || text.Contains("�", StringComparison.Ordinal);
        }
    }
}
