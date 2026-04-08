using System.ComponentModel.DataAnnotations;

namespace FrestLandingPage.Models
{
    public class Vehicle
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        [StringLength(50)]
        public string VehicleId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string Name { get; set; }
        
        public double Latitude { get; set; }
        
        public double Longitude { get; set; }
        
        public double? DestLatitude { get; set; }
        
        public double? DestLongitude { get; set; }
        
        [StringLength(200)]
        public string DestLocation { get; set; }
        
        [StringLength(200)]
        public string Location { get; set; }
        
        [StringLength(200)]
        public string StartingRoute { get; set; }
        
        [StringLength(200)]
        public string EndingRoute { get; set; }
        
        [StringLength(50)]
        public string Status { get; set; }
        
        public int Progress { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        
        public DateTime? UpdatedAt { get; set; }
    }
}
