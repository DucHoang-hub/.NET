using System.ComponentModel.DataAnnotations;

namespace FrestLandingPage.Models
{
    public class ComparisonFeature
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Category { get; set; } = "Features";

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Value for Starter plan. "true"/"false" for boolean, or text like "150+", "Unlimited", "25"
        /// </summary>
        [StringLength(50)]
        public string StarterValue { get; set; } = "false";

        /// <summary>
        /// Value for Pro plan.
        /// </summary>
        [StringLength(50)]
        public string ProValue { get; set; } = "false";

        /// <summary>
        /// Value for Enterprise plan.
        /// </summary>
        [StringLength(50)]
        public string EnterpriseValue { get; set; } = "false";

        public int SortOrder { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
