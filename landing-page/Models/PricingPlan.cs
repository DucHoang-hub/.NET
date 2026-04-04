using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("PricingPlans")]
    public class PricingPlan
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Name { get; set; } = string.Empty;

        [StringLength(200)]
        public string Tagline { get; set; } = string.Empty;

        [StringLength(100)]
        public string Icon { get; set; } = string.Empty;

        [StringLength(20)]
        public string MonthlyPrice { get; set; } = "0";

        [StringLength(20)]
        public string AnnualPrice { get; set; } = "0";

        public bool IsPopular { get; set; } = false;

        [StringLength(20)]
        public string ButtonStyle { get; set; } = "outline"; // "outline" or "primary"

        [StringLength(20)]
        public string? Badge { get; set; }

        [StringLength(200)]
        public string? Description { get; set; }

        [StringLength(50)]
        public string Page { get; set; } = "home"; // "home" or "pricing"

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;

        // Navigation
        public virtual ICollection<PricingFeature> Features { get; set; } = new List<PricingFeature>();
    }
}
