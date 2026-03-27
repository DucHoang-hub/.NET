namespace FrestLandingPage.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public int SKU { get; set; }
        public int Qty { get; set; }
        public string Status { get; set; } = "Active";
        public string Material { get; set; } = string.Empty;
        public string Dimensions { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public double Rating { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.Now;
    }
}
