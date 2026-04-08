using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FrestLandingPage.Data;
using FrestLandingPage.Models;

namespace FrestLandingPage.Controllers.Api
{
    [Route("api/v1/users")]
    [ApiController]
    public class UsersApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UsersApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/v1/users?role=Admin&plan=Basic&status=Active&search=keyword&page=1&pageSize=10
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? role = null,
            [FromQuery] string? plan = null,
            [FromQuery] string? status = null,
            [FromQuery] string? search = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var query = _context.Users
                .Include(u => u.Role)
                .AsQueryable();

            // Filter by role name
            if (!string.IsNullOrWhiteSpace(role))
                query = query.Where(u => u.Role != null && u.Role.Name == role);

            // Filter by plan
            if (!string.IsNullOrWhiteSpace(plan))
                query = query.Where(u => u.Plan == plan);

            // Filter by status
            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(u => u.Status == status);

            // Search
            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(u =>
                    u.Username.Contains(search) ||
                    u.Email.Contains(search) ||
                    (u.FullName != null && u.FullName.Contains(search)) ||
                    (u.Company != null && u.Company.Contains(search)));

            var total = await query.CountAsync();

            var users = await query
                .OrderByDescending(u => u.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new
                {
                    u.Id,
                    username = u.Username,
                    email = u.Email,
                    fullName = u.FullName,
                    phone = u.Phone,
                    avatar = u.AvatarUrl,
                    department = u.Department,
                    jobTitle = u.JobTitle,
                    company = u.Company,
                    country = u.Country,
                    plan = u.Plan,
                    billing = u.Billing,
                    status = u.Status,
                    role = u.Role != null ? u.Role.Name : null,
                    roleId = u.RoleId,
                    isActive = u.IsActive,
                    createdAt = u.CreatedAt.ToString("MMM dd, yyyy"),
                    lastLogin = u.LastLoginAt.HasValue ? u.LastLoginAt.Value.ToString("MMM dd, yyyy") : null
                })
                .ToListAsync();

            return Ok(new
            {
                data = users,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling((double)total / pageSize)
            });
        }

        /// <summary>
        /// GET /api/v1/users/stats - Get user statistics
        /// </summary>
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalUsers = await _context.Users.CountAsync();
            var activeUsers = await _context.Users.CountAsync(u => u.Status == "Active");
            var pendingUsers = await _context.Users.CountAsync(u => u.Status == "Pending");
            var inactiveUsers = await _context.Users.CountAsync(u => u.Status == "Inactive");

            return Ok(new
            {
                total = totalUsers,
                active = activeUsers,
                pending = pendingUsers,
                inactive = inactiveUsers
            });
        }

        /// <summary>
        /// GET /api/v1/users/{id}
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
                return NotFound(new { error = $"User with ID {id} not found" });

            return Ok(new
            {
                data = new
                {
                    user.Id,
                    username = user.Username,
                    email = user.Email,
                    fullName = user.FullName,
                    phone = user.Phone,
                    avatar = user.AvatarUrl,
                    department = user.Department,
                    jobTitle = user.JobTitle,
                    company = user.Company,
                    country = user.Country,
                    plan = user.Plan,
                    billing = user.Billing,
                    status = user.Status,
                    role = user.Role?.Name,
                    roleId = user.RoleId,
                    isActive = user.IsActive,
                    createdAt = user.CreatedAt.ToString("MMM dd, yyyy")
                }
            });
        }

        /// <summary>
        /// POST /api/v1/users - Create user
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateUserDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { error = "Invalid data", details = ModelState });

            // Check email uniqueness
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return Conflict(new { error = "Email already exists" });

            // Check username uniqueness
            var username = dto.Username ?? dto.Email.Split('@')[0];
            if (await _context.Users.AnyAsync(u => u.Username == username))
                username = username + new Random().Next(100, 999);

            var user = new User
            {
                Username = username,
                Email = dto.Email,
                PasswordHash = BCryptHash(dto.Password ?? "Password123"),
                FullName = dto.FullName,
                Phone = dto.Phone,
                Company = dto.Company,
                Country = dto.Country,
                Plan = dto.Plan ?? "Basic",
                Billing = dto.Billing ?? "Auto Debit",
                Status = dto.Status ?? "Pending",
                RoleId = dto.RoleId,
                IsActive = dto.Status == "Active",
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = user.Id },
                new { data = new { id = user.Id }, message = "User created successfully" });
        }

        /// <summary>
        /// PUT /api/v1/users/{id} - Update user
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUserDto dto)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { error = $"User with ID {id} not found" });

            if (dto.FullName != null) user.FullName = dto.FullName;
            if (dto.Email != null)
            {
                if (await _context.Users.AnyAsync(u => u.Email == dto.Email && u.Id != id))
                    return Conflict(new { error = "Email already in use" });
                user.Email = dto.Email;
            }
            if (dto.Phone != null) user.Phone = dto.Phone;
            if (dto.Company != null) user.Company = dto.Company;
            if (dto.Country != null) user.Country = dto.Country;
            if (dto.Plan != null) user.Plan = dto.Plan;
            if (dto.Billing != null) user.Billing = dto.Billing;
            if (dto.Status != null)
            {
                user.Status = dto.Status;
                user.IsActive = dto.Status == "Active";
            }
            if (dto.RoleId.HasValue) user.RoleId = dto.RoleId;
            if (dto.Department != null) user.Department = dto.Department;
            if (dto.JobTitle != null) user.JobTitle = dto.JobTitle;

            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "User updated successfully" });
        }

        /// <summary>
        /// DELETE /api/v1/users/{id} - Soft delete
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { error = $"User with ID {id} not found" });

            user.IsDeleted = true;
            user.IsActive = false;
            user.Status = "Inactive";
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully" });
        }

        /// <summary>
        /// GET /api/v1/users/roles - Get all roles for dropdowns
        /// </summary>
        [HttpGet("roles")]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await _context.Roles
                .Select(r => new { r.Id, r.Name })
                .ToListAsync();

            return Ok(new { data = roles });
        }

        // Simple hash (in production use BCrypt properly)
        private string BCryptHash(string password)
        {
            using var sha = System.Security.Cryptography.SHA256.Create();
            var bytes = System.Text.Encoding.UTF8.GetBytes(password);
            var hash = sha.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }
    }

    // ===== User DTOs =====
    public class CreateUserDto
    {
        public string? Username { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Password { get; set; }
        public string? FullName { get; set; }
        public string? Phone { get; set; }
        public string? Company { get; set; }
        public string? Country { get; set; }
        public string? Plan { get; set; }
        public string? Billing { get; set; }
        public string? Status { get; set; }
        public int? RoleId { get; set; }
    }

    public class UpdateUserDto
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Company { get; set; }
        public string? Country { get; set; }
        public string? Plan { get; set; }
        public string? Billing { get; set; }
        public string? Status { get; set; }
        public int? RoleId { get; set; }
        public string? Department { get; set; }
        public string? JobTitle { get; set; }
    }
}
