using Microsoft.EntityFrameworkCore;
using StudentPortalCF.Api.Models;

namespace StudentPortalCF.Api.Data;

/// <summary>
/// Central EF Core class. Data Annotations on the models cover simple rules;
/// the Fluent API below covers relationships, constraints and seed data.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Course> Courses => Set<Course>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.ToTable(t => t.HasCheckConstraint("CK_Users_Designation", "[Designation] IN ('Teacher','Student')"));
        });

        modelBuilder.Entity<Course>(entity =>
        {
            entity.Property(c => c.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.ToTable(t => t.HasCheckConstraint("CK_Courses_Credits", "[Credits] BETWEEN 1 AND 10"));

            // One user (Teacher) creates many courses; deleting the user keeps the course
            entity.HasOne(c => c.Creator)
                  .WithMany(u => u.Courses)
                  .HasForeignKey(c => c.CreatedBy)
                  .OnDelete(DeleteBehavior.SetNull);

            // Seed data (applied by the migration)
            entity.HasData(
                new Course { CourseId = 1, Title = "Mathematics", Description = "Algebra, calculus and statistics", Credits = 4, CreatedAt = new DateTime(2026, 1, 1) },
                new Course { CourseId = 2, Title = "Physics", Description = "Mechanics, optics and electricity", Credits = 4, CreatedAt = new DateTime(2026, 1, 1) },
                new Course { CourseId = 3, Title = "English", Description = "Grammar, writing and literature", Credits = 3, CreatedAt = new DateTime(2026, 1, 1) });
        });
    }
}
