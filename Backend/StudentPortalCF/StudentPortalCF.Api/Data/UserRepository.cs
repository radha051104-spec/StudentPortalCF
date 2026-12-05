using Microsoft.EntityFrameworkCore;
using StudentPortalCF.Api.Models;

namespace StudentPortalCF.Api.Data;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;

    public UserRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<User?> GetByEmailAsync(string email) =>
        _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == email);

    public Task<bool> EmailExistsAsync(string email) =>
        _db.Users.AnyAsync(u => u.Email == email);

    public async Task<int> CreateAsync(User user)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user.UserId;
    }

    public async Task<bool> UpdatePasswordAsync(int userId, string passwordHash)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return false;

        user.PasswordHash = passwordHash;
        await _db.SaveChangesAsync();
        return true;
    }
}
