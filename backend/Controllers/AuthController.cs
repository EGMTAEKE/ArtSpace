using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto registerDto)
        {
            try
            {
                Console.WriteLine($"=== REGISTER REQUEST ===");
                Console.WriteLine($"Username: {registerDto.Username}");
                Console.WriteLine($"Email: {registerDto.Email}");

                
                if (await _context.Users.AnyAsync(u => u.Username == registerDto.Username))
                    return BadRequest("Username already exists");

                if (await _context.Users.AnyAsync(u => u.Email == registerDto.Email))
                    return BadRequest("Email already exists");

                
                var passwordHash = PasswordHasher.HashPassword(registerDto.Password);

                var user = new User
                {
                    Username = registerDto.Username,
                    Email = registerDto.Email,
                    PasswordHash = passwordHash,
                    RegistrationDate = DateTime.Now
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                Console.WriteLine($" User registered: {user.UserID}");

                
                var token = GenerateJwtToken(user);
                return Ok(new
                {
                    token = token,
                    userId = user.UserID,
                    username = user.Username
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($" Registration error: {ex}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto loginDto)
        {
            try
            {
                Console.WriteLine($"=== LOGIN REQUEST ===");
                Console.WriteLine($"Username: {loginDto.Username}");

                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Username == loginDto.Username);

                if (user == null)
                {
                    Console.WriteLine("❌ User not found");
                    return Unauthorized("Invalid credentials");
                }

                if (!PasswordHasher.VerifyPassword(loginDto.Password, user.PasswordHash))
                {
                    Console.WriteLine(" Invalid password");
                    return Unauthorized("Invalid credentials");
                }

                var token = GenerateJwtToken(user);
                Console.WriteLine($" Login successful: {user.UserID}");

                return Ok(new
                {
                    token = token,
                    userId = user.UserID,
                    username = user.Username
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($" Login error: {ex}");
                return StatusCode(500, "Internal server error");
            }
        }

        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
                new Claim(ClaimTypes.Name, user.Username)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                _configuration["Jwt:Key"] ?? "your_super_secret_key_here_12345"));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: "ArtSpace",
                audience: "ArtSpaceUsers",
                claims: claims,
                expires: DateTime.Now.AddDays(7), 
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [HttpGet("test")]
        [Microsoft.AspNetCore.Authorization.Authorize] 
        public IActionResult TestAuth()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            return Ok(new
            {
                message = "You are authenticated!",
                userId = userId,
                username = username
            });
        }
    }
}