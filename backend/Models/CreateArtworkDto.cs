namespace WebApplication1.Models
{
    public class CreateArtworkDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? ImageURL { get; set; }
        public string Category { get; set; } = string.Empty;
        public int AuthorID { get; set; }
        public bool IsPublic { get; set; } = true;
    }
}
