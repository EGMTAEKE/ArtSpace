using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ArtworksController : ControllerBase
    {
        private readonly ApplicationDbContext _context;


        public ArtworksController(ApplicationDbContext context)
        {
            _context = context;
        }
        [HttpGet]
        public async Task<ActionResult<List<Artwork>>> GetArtworks()
        {
            try
            {
                Console.WriteLine("=== DEBUG ARTWORKS LOADING ===");

                var artworksWithoutAuthor = await _context.Artworks
                    .Where(a => a.IsPublic)
                    .OrderByDescending(a => a.UploadDate)
                    .ToListAsync();

                Console.WriteLine($"Found {artworksWithoutAuthor.Count} artworks without Include");

                var artworks = new List<Artwork>();

                foreach (var artwork in artworksWithoutAuthor)
                {
                    try
                    {
                        var fullArtwork = await _context.Artworks
                            .Include(a => a.Author)
                            .FirstOrDefaultAsync(a => a.ArtworkID == artwork.ArtworkID);

                        if (fullArtwork != null)
                        {
                            artworks.Add(fullArtwork);
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Error loading artwork {artwork.ArtworkID}: {ex.Message}");
                   
                        artworks.Add(artwork);
                    }
                }

                Console.WriteLine($"Successfully loaded {artworks.Count} artworks with authors");
                return artworks;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Fatal error: {ex}");
          
                return await _context.Artworks
                    .Where(a => a.IsPublic)
                    .OrderByDescending(a => a.UploadDate)
                    .ToListAsync();
            }
        }


        [HttpGet("{id}")]
        public async Task<ActionResult<Artwork>> GetArtwork(int id)
        {
            var artwork = await _context.Artworks
                .Include(a => a.Author)
                .FirstOrDefaultAsync(a => a.ArtworkID == id);

            if (artwork == null)
            {
                return NotFound();
            }

            return artwork;
        }

        [HttpPost]
        public async Task<ActionResult<Artwork>> CreateArtwork(CreateArtworkDto artworkDto)
        {
            try
            {
                Console.WriteLine($"=== CREATE ARTWORK REQUEST ===");
                Console.WriteLine($"Title: {artworkDto.Title}");
                Console.WriteLine($"AuthorID: {artworkDto.AuthorID}");
                Console.WriteLine($"Category: {artworkDto.Category}");
                var authorExists = await _context.Users.AnyAsync(u => u.UserID == artworkDto.AuthorID);
                if (!authorExists)
                {
                    return BadRequest("Author not found");
                }

                var artwork = new Artwork
                {
                    Title = artworkDto.Title,
                    Description = artworkDto.Description,
                    ImageURL = artworkDto.ImageURL,
                    Category = artworkDto.Category,
                    AuthorID = artworkDto.AuthorID,
                    IsPublic = artworkDto.IsPublic,
                    UploadDate = DateTime.Now,
                    LikesCount = 0
                };

                _context.Artworks.Add(artwork);
                await _context.SaveChangesAsync();

                var createdArtwork = await _context.Artworks
                    .Include(a => a.Author)
                    .FirstOrDefaultAsync(a => a.ArtworkID == artwork.ArtworkID);

                Console.WriteLine($" Artwork created with ID: {artwork.ArtworkID}");
                return CreatedAtAction(nameof(GetArtwork), new { id = artwork.ArtworkID }, createdArtwork);
            }
            catch (Exception ex)
            {
                Console.WriteLine($" Error creating artwork: {ex}");
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateArtwork(int id, Artwork updatedArtwork)
        {
            if (id != updatedArtwork.ArtworkID)
            {
                return BadRequest();
            }

            _context.Entry(updatedArtwork).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ArtworkExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        private bool ArtworkExists(int id)
        {
            return _context.Artworks.Any(e => e.ArtworkID == id);
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteArtwork(int id)
        {
            try
            {
                var artwork = await _context.Artworks
                    .Include(a => a.Likes)
                    .FirstOrDefaultAsync(a => a.ArtworkID == id);

                if (artwork == null)
                {
                    return NotFound();
                }

                if (artwork.Likes.Any())
                {
                    _context.Likes.RemoveRange(artwork.Likes);
                }

                _context.Artworks.Remove(artwork);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting artwork {id}: {ex}");
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }


        [HttpGet("user/{userId}")]
        public async Task<ActionResult<List<Artwork>>> GetArtworksByUser(int userId)
        {
            return await _context.Artworks
                .Where(a => a.AuthorID == userId)
                .Include(a => a.Author)
                .ToListAsync();
        }

        
        [HttpGet("category/{category}")]
        public async Task<ActionResult<List<Artwork>>> GetArtworksByCategory(string category)
        {
            return await _context.Artworks
                .Where(a => a.Category.ToLower() == category.ToLower())
                .Include(a => a.Author)
                .ToListAsync();
        }


    }
}
