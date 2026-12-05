using StudentPortalCF.Api.Models;

namespace StudentPortalCF.Api.Data;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<bool> EmailExistsAsync(string email);
    Task<int> CreateAsync(User user);
    Task<bool> UpdatePasswordAsync(int userId, string passwordHash);
}
