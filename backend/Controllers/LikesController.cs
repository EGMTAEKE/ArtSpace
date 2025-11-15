using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LikesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;


        public LikesController(ApplicationDbContext context)
        {
            _context = context;
        }
        [HttpPost("artwork/{artworkId}/like/{userId}")]
        
        public async Task<ActionResult<Like>> LikeArtwork(int artworkId, int userId)
        {
            var existingLike = await _context.Likes
                .FirstOrDefaultAsync(l => l.ArtworkID == artworkId && l.UserID == userId);

            if (existingLike != null) 
            {
                return BadRequest("Вы уже лайкнули эту работу");
            }

            var user = await _context.Users.FindAsync(userId);
            var artwork = await _context.Artworks.FindAsync(artworkId);

            if (user == null || artwork == null)
            {
                return NotFound("Работы или пользователя не найдено");
            }

            var like = new Like
            {
                UserID = userId,
                ArtworkID = artworkId,
                LikeDate = DateTime.Now,
            };
            artwork.LikesCount++;

            _context.Likes.Add(like);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Работа лайкнута", likesCount = artwork.LikesCount });
        }
        [HttpDelete("artwork/{artworkId}/unlike/{userId}")]

        public async Task<ActionResult> unLikeArtwork(int artworkId, int userId)
        {
            var Like = await _context.Likes
               .FirstOrDefaultAsync(l => l.ArtworkID == artworkId && l.UserID == userId);

            if (Like == null)
            {
                return NotFound("Лайк не найден");
            }

            
            var artwork = await _context.Artworks.FindAsync(artworkId);
            if (artwork != null && artwork.LikesCount > 0)
            {
                artwork.LikesCount--;
            }
            
            _context.Likes.Remove(Like);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Лайк удалён", likesCount = artwork?.LikesCount });

        }
        [HttpGet("artwork/{artworkId}")]

        public async Task<ActionResult<List<Like>>> GetArtworkLikes(int artworkId)
        {
            return await _context.Likes
                .Where(l => l.ArtworkID == artworkId)
                .Include(l => l.User)
                .ToListAsync();
        }
        [HttpGet("user/{userId}")]

        public async Task<ActionResult<List<Like>>> GetUserLikes(int userId)
        {
            return await _context.Likes
                .Where(l => l.UserID == userId)
                .Include(l => l.Artwork)
                .ThenInclude(a => a.Author)
                .ToListAsync();
        }
        [HttpGet("artwork/{artworkId}/check/{userId}")]
        public async Task<ActionResult<bool>> CheckUserLike(int artworkId, int userId)
        {
            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.ArtworkID == artworkId && l.UserID == userId);

            return like != null;
        }
    }
}
