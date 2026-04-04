using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FrestLandingPage.Models
{
    [Table("PricingFeatures")]
    public class PricingFeature
    {
        [Key]
        public int Id { get; set; }

        public int PricingPlanId { get; set; }

        [Required]
        [StringLength(200)]
        public string Text { get; set; } = string.Empty;

        public bool IsIncluded { get; set; } = true;

        public int SortOrder { get; set; } = 0;

        // Navigation
        [ForeignKey("PricingPlanId")]
        public virtual PricingPlan PricingPlan { get; set; } = null!;
    }
}
