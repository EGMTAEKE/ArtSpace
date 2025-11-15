namespace WebApplication1.Models
{
    public class Artwork
    {
        public int ArtworkID { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? ImageURL { get; set; } 
        public string Category { get; set; } = string.Empty;
        public DateTime UploadDate { get; set; } = DateTime.Now;
        public int LikesCount { get; set; } = 0;
        public bool IsPublic { get; set; } = true;


        public int AuthorID { get; set; }

       
        public User Author { get; set; } = null!;
        public List<Like> Likes { get; set; } = new();
    }
}
