namespace WebApplication1.Models
{
    public class User
    {
        public int UserID { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public DateTime RegistrationDate { get; set; } = DateTime.Now;
        public string? AvatarURL { get; set; }
        public string? Bio { get; set; }
        public List<Artwork> Artworks { get; set; } = new();
        public List<Like> Likes { get; set; } = new();
    }
}
