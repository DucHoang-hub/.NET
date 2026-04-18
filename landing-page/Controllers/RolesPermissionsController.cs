using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;
using FrestLandingPage.ViewModels;

namespace FrestLandingPage.Controllers
{
    public class RolesPermissionsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public RolesPermissionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Roles()
        {
            ViewData["Title"] = "Roles List";

            // Seed roles if the table is empty
            if (!await _context.Roles.AnyAsync())
            {
                var seedRoles = new List<Role>
                {
                    new Role { Name = "Administrator", Description = "Full system access" },
                    new Role { Name = "Manager", Description = "Manage teams and projects" },
                    new Role { Name = "Users", Description = "Standard user access" },
                    new Role { Name = "Support", Description = "Customer support access" },
                    new Role { Name = "Restricted User", Description = "Limited access" }
                };
                _context.Roles.AddRange(seedRoles);
                await _context.SaveChangesAsync();
            }

            // Seed users if fewer than 30 users exist
            var userCount = await _context.Users.CountAsync();
            if (userCount < 30)
            {
                var roles = await _context.Roles.ToListAsync();
                var adminRole = roles.FirstOrDefault(r => r.Name == "Administrator");
                var managerRole = roles.FirstOrDefault(r => r.Name == "Manager");
                var usersRole = roles.FirstOrDefault(r => r.Name == "Users");
                var supportRole = roles.FirstOrDefault(r => r.Name == "Support");
                var restrictedRole = roles.FirstOrDefault(r => r.Name == "Restricted User");

                var seedUsers = new List<User>
                {
                    new User { Username = "nguyenvanan", FullName = "Nguyễn Văn An", Email = "nguyenvanan@gmail.com", PasswordHash = "1234", RoleId = adminRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "tranthibinh", FullName = "Trần Thị Bình", Email = "tranthibinh@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Startup", Billing = "Manual", Status = "Active" },
                    new User { Username = "levancuong", FullName = "Lê Văn Cường", Email = "levancuong@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Basic", Billing = "Auto Debit", Status = "Inactive" },
                    new User { Username = "phamthidung", FullName = "Phạm Thị Dung", Email = "phamthidung@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Company", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "hoangvanem", FullName = "Hoàng Văn Em", Email = "hoangvanem@gmail.com", PasswordHash = "1234", RoleId = restrictedRole?.Id, Plan = "Basic", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "vuthigiang", FullName = "Vũ Thị Giang", Email = "vuthigiang@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Team", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "dangvanhai", FullName = "Đặng Văn Hải", Email = "dangvanhai@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "buithihoa", FullName = "Bùi Thị Hoa", Email = "buithihoa@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Startup", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "dovaninh", FullName = "Đỗ Văn Inh", Email = "dovaninh@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Basic", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "hothikim", FullName = "Hồ Thị Kim", Email = "hothikim@gmail.com", PasswordHash = "1234", RoleId = adminRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "ngothilan", FullName = "Ngô Thị Lan", Email = "ngothilan@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Team", Billing = "Manual", Status = "Active" },
                    new User { Username = "truongvanminh", FullName = "Trương Văn Minh", Email = "truongvanminh@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Company", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "lythy", FullName = "Lý Thị Ngọc", Email = "lythingoc@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Basic", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "havanphu", FullName = "Hà Văn Phú", Email = "havanphu@gmail.com", PasswordHash = "1234", RoleId = adminRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "maithiquyen", FullName = "Mai Thị Quyên", Email = "maithiquyen@gmail.com", PasswordHash = "1234", RoleId = restrictedRole?.Id, Plan = "Basic", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "dinh vanson", FullName = "Đinh Văn Sơn", Email = "dinhvanson@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Startup", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "luongthitam", FullName = "Lương Thị Tâm", Email = "luongthitam@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "vovanut", FullName = "Võ Văn Út", Email = "vovanut@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Team", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "duongthivan", FullName = "Dương Thị Vân", Email = "duongthivan@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Company", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "tavanxuan", FullName = "Tạ Văn Xuân", Email = "tavanxuan@gmail.com", PasswordHash = "1234", RoleId = adminRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "caothiyen", FullName = "Cao Thị Yến", Email = "caothiyen@gmail.com", PasswordHash = "1234", RoleId = restrictedRole?.Id, Plan = "Basic", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "trinhvanbao", FullName = "Trịnh Văn Bảo", Email = "trinhvanbao@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Startup", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "nghiemthicuc", FullName = "Nghiêm Thị Cúc", Email = "nghiemthicuc@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Team", Billing = "Manual", Status = "Active" },
                    new User { Username = "lamvanduc", FullName = "Lâm Văn Đức", Email = "lamvanduc@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Company", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "kieuthi hue", FullName = "Kiều Thị Huệ", Email = "kieuthihue@gmail.com", PasswordHash = "1234", RoleId = adminRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "tovankhoa", FullName = "Tô Văn Khoa", Email = "tovankhoa@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Basic", Billing = "Auto Debit", Status = "Inactive" },
                    new User { Username = "chuthiloan", FullName = "Chu Thị Loan", Email = "chuthiloan@gmail.com", PasswordHash = "1234", RoleId = managerRole?.Id, Plan = "Enterprise", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "sonvannam", FullName = "Sơn Văn Nam", Email = "sonvannam@gmail.com", PasswordHash = "1234", RoleId = restrictedRole?.Id, Plan = "Basic", Billing = "Manual", Status = "Inactive" },
                    new User { Username = "quachthioanh", FullName = "Quách Thị Oanh", Email = "quachthioanh@gmail.com", PasswordHash = "1234", RoleId = supportRole?.Id, Plan = "Startup", Billing = "Auto Debit", Status = "Active" },
                    new User { Username = "giapvanphong", FullName = "Giáp Văn Phong", Email = "giapvanphong@gmail.com", PasswordHash = "1234", RoleId = usersRole?.Id, Plan = "Team", Billing = "Manual", Status = "Active" }
                };

                foreach (var user in seedUsers)
                {
                    if (!await _context.Users.AnyAsync(u => u.Username == user.Username))
                    {
                        _context.Users.Add(user);
                    }
                }
                await _context.SaveChangesAsync();
            }

            // Build ViewModel
            var roleCards = await _context.Roles
                .Select(r => new RoleCardViewModel
                {
                    Id = r.Id,
                    Name = r.Name,
                    Description = r.Description,
                    TotalUsers = r.Users.Count()
                })
                .ToListAsync();

            var users = await _context.Users
                .Include(u => u.Role)
                .Select(u => new UserRoleViewModel
                {
                    Id = u.Id,
                    FullName = u.FullName ?? u.Username,
                    Email = u.Email,
                    AvatarUrl = u.AvatarUrl,
                    RoleName = u.Role != null ? u.Role.Name : "N/A",
                    Plan = u.Plan,
                    Billing = u.Billing,
                    Status = u.Status
                })
                .ToListAsync();

            var viewModel = new RolesViewModel
            {
                RoleCards = roleCards,
                Users = users
            };

            return View(viewModel);
        }

        public async Task<IActionResult> Permissions()
        {
            ViewData["Title"] = "Permissions List";

            // Ensure roles exist
            if (!await _context.Roles.AnyAsync())
            {
                var seedRoles = new List<Role>
                {
                    new Role { Name = "Administrator", Description = "Full system access" },
                    new Role { Name = "Manager", Description = "Manage teams and projects" },
                    new Role { Name = "Users", Description = "Standard user access" },
                    new Role { Name = "Support", Description = "Customer support access" },
                    new Role { Name = "Restricted User", Description = "Limited access" }
                };
                _context.Roles.AddRange(seedRoles);
                await _context.SaveChangesAsync();
            }

            // Seed permissions if empty
            if (!await _context.Permissions.AnyAsync())
            {
                var roles = await _context.Roles.ToListAsync();
                var admin = roles.FirstOrDefault(r => r.Name == "Administrator");
                var manager = roles.FirstOrDefault(r => r.Name == "Manager");
                var users = roles.FirstOrDefault(r => r.Name == "Users");
                var support = roles.FirstOrDefault(r => r.Name == "Support");
                var restricted = roles.FirstOrDefault(r => r.Name == "Restricted User");

                // Define permissions with their assigned roles
                var permDefs = new List<(string Name, Role[] Roles)>
                {
                    ("Management", new[] { admin! }),
                    ("Manage Billing & Roles", new[] { admin! }),
                    ("Add & Remove Users", new[] { admin!, manager! }),
                    ("Project Planning", new[] { admin!, users!, support! }),
                    ("Manage Email Sequences", new[] { admin!, users!, support! }),
                    ("Client Communication", new[] { admin!, manager! }),
                    ("Only View", new[] { admin!, restricted! }),
                    ("Financial Management", new[] { admin!, manager! }),
                    ("Manage Others' Tasks", new[] { admin!, support! }),
                    ("Reporting", new[] { admin!, manager!, users! }),
                    ("API Control", new[] { admin! }),
                    ("Database Management", new[] { admin!, manager! }),
                    ("Repository Management", new[] { admin!, manager!, users! }),
                    ("Payroll", new[] { admin!, manager! }),
                    ("User Management", new[] { admin!, manager!, support! }),
                };

                foreach (var pd in permDefs)
                {
                    var perm = new Permission { Name = pd.Name, CreatedAt = DateTime.UtcNow };
                    _context.Permissions.Add(perm);
                    await _context.SaveChangesAsync(); // save to get Id

                    foreach (var role in pd.Roles)
                    {
                        _context.RolePermissions.Add(new RolePermission
                        {
                            PermissionId = perm.Id,
                            RoleId = role.Id
                        });
                    }
                }
                await _context.SaveChangesAsync();
            }

            // Build ViewModel
            var permissions = await _context.Permissions
                .Include(p => p.RolePermissions)
                    .ThenInclude(rp => rp.Role)
                .OrderBy(p => p.Id)
                .Select(p => new PermissionItemViewModel
                {
                    Id = p.Id,
                    Name = p.Name,
                    AssignedRoles = p.RolePermissions.Select(rp => rp.Role.Name).ToList(),
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            var viewModel = new PermissionsViewModel
            {
                Permissions = permissions
            };

            return View(viewModel);
        }
    }
}
