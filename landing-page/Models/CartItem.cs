using System;

namespace FrestLandingPage.Models
{
    public class CartItem
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string Image { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }

        // Thuộc tính tính tổng tiền cho từng dòng sản phẩm
        public decimal TotalPrice => Price * Quantity;
    }
}