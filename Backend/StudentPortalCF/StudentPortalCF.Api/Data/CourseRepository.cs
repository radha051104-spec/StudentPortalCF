using Microsoft.EntityFrameworkCore;
using StudentPortalCF.Api.Models;

namespace StudentPortalCF.Api.Data;

public class CourseRepository : ICourseRepository
{
    private readonly AppDbContext _db;

    public CourseRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<List<Course>> GetAllAsync() =>
        _db.Courses.AsNoTracking().Include(c => c.Creator).OrderBy(c => c.CourseId).ToListAsync();

    public Task<Course?> GetByIdAsync(int id) =>
        _db.Courses.AsNoTracking().Include(c => c.Creator).FirstOrDefaultAsync(c => c.CourseId == id);

    public async Task<int> CreateAsync(Course course)
    {
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();
        return course.CourseId;
    }

    public async Task<bool> UpdateAsync(Course course)
    {
        var existing = await _db.Courses.FindAsync(course.CourseId);
        if (existing is null) return false;

        existing.Title = course.Title;
        existing.Description = course.Description;
        existing.Credits = course.Credits;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var existing = await _db.Courses.FindAsync(id);
        if (existing is null) return false;

        _db.Courses.Remove(existing);
        await _db.SaveChangesAsync();
        return true;
    }
}
