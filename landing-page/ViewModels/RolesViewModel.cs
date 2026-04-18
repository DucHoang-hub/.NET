using FrestLandingPage.Models;

namespace FrestLandingPage.ViewModels
{
    public class RolesViewModel
    {
        public List<RoleCardViewModel> RoleCards { get; set; } = new();
        public List<UserRoleViewModel> Users { get; set; } = new();
    }

    public class RoleCardViewModel
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int TotalUsers { get; set; }
    }

    public class UserRoleViewModel
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? AvatarUrl { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public string? Plan { get; set; }
        public string? Billing { get; set; }
        public string Status { get; set; } = "Active";
    }

    // === Permissions ViewModels ===
    public class PermissionsViewModel
    {
        public List<PermissionItemViewModel> Permissions { get; set; } = new();
    }

    public class PermissionItemViewModel
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public List<string> AssignedRoles { get; set; } = new();
        public DateTime CreatedAt { get; set; }
    }
}

