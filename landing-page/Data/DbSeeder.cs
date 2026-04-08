using FrestLandingPage.Models;
using Microsoft.EntityFrameworkCore;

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
            }
            catch (Exception ex)
            {
                Console.WriteLine($"⚠️ Seeding skipped or partial: {ex.Message}");
            }
        }
    }
}
