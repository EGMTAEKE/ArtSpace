namespace WebApplication1.Models
{
    public class Like
    {
        public int LikeID { get; set; }
        public DateTime LikeDate { get; set; } = DateTime.Now;
        public int ArtworkID { get; set; }
        public int UserID { get; set; }
        public User User { get; set; } = null!;
        public Artwork Artwork { get; set; } = null!;
    }
}
