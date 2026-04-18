namespace FrestLandingPage.ViewModels
{
    public class AccountSettingsViewModel
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? AvatarUrl { get; set; }
        public string? Company { get; set; }
        public string? Country { get; set; }
        public string? Plan { get; set; }
        public string? Billing { get; set; }
        public string Status { get; set; } = "Active";
        public string? RoleName { get; set; }

        // Address fields (from first Address or empty)
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }
        public string? PostalCode { get; set; }
    }
}
