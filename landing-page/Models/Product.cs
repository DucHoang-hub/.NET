using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("Products")]
    public class Product
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(20)]
        public string Code { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [StringLength(50)]
        public string Category { get; set; } = string.Empty;

        [StringLength(500)]
        public string Image { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        public int Stock { get; set; }

        public int SKU { get; set; }

        public int Qty { get; set; }

        [StringLength(20)]
        public string Status { get; set; } = "Publish";

        [StringLength(100)]
        public string Material { get; set; } = string.Empty;

        [StringLength(50)]
        public string Dimensions { get; set; } = string.Empty;

        [StringLength(50)]
        public string Color { get; set; } = string.Empty;

        public double Rating { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    }
}
