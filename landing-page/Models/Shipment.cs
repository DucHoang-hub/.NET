using System.ComponentModel.DataAnnotations;

namespace FrestLandingPage.Models
{
    public class Shipment
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        [StringLength(50)]
        public string ShipmentId { get; set; }
        
        [Required]
        [StringLength(200)]
        public string Description { get; set; }
        
        [StringLength(200)]
        public string Origin { get; set; }
        
        [StringLength(200)]
        public string Destination { get; set; }
        
        [StringLength(50)]
        public string Status { get; set; }
        
        public decimal Value { get; set; }
        
        public DateTime ShipmentDate { get; set; }
        
        public DateTime? DeliveryDate { get; set; }
        
        public int? VehicleId { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
