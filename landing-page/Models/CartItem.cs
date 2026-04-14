using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    public class CartItem
    {
        [Key]
        public int Id { get; set; }

        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public User? User { get; set; }

        public int ProductId { get; set; }
        [ForeignKey("ProductId")]
        public Product? Product { get; set; }

        // Snapshot data khi thêm vào giỏ hàng
        public string ProductName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? Image { get; set; }

        public int Quantity { get; set; }

        // Tính tổng tiền
        [NotMapped]
        public decimal TotalPrice => Price * Quantity;
    }
}