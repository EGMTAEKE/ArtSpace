using System.Collections.Generic;
using System.Reflection.Emit;
using WebApplication1.Models;
using Microsoft.EntityFrameworkCore;


namespace WebApplication1.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Artwork> Artworks { get; set; }
        public DbSet<Like> Likes { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            
            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(u => u.Username)
                      .HasColumnName("Username");
            });

            
            modelBuilder.Entity<Artwork>()
                .HasOne(a => a.Author)
                .WithMany(u => u.Artworks)
                .HasForeignKey(a => a.AuthorID);

            modelBuilder.Entity<Like>()
                .HasOne(l => l.User)
                .WithMany(u => u.Likes)
                .HasForeignKey(l => l.UserID);

            modelBuilder.Entity<Like>()
                .HasOne(l => l.Artwork)
                .WithMany(a => a.Likes)
                .HasForeignKey(l => l.ArtworkID);

            modelBuilder.Entity<Like>()
                .HasIndex(l => new { l.UserID, l.ArtworkID })
                .IsUnique();
        }
    }
}