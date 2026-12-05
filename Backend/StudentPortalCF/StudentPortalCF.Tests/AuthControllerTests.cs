using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using StudentPortalCF.Api.Controllers;
using StudentPortalCF.Api.Data;
using StudentPortalCF.Api.DTOs;
using StudentPortalCF.Api.Models;
using StudentPortalCF.Api.Services;
using BCryptNet = BCrypt.Net.BCrypt;

namespace StudentPortalCF.Tests;

public class AuthControllerTests
{
    private readonly Mock<IUserRepository> _users = new();
    private readonly Mock<ITokenService> _tokens = new();

    private AuthController CreateController() => new(_users.Object, _tokens.Object);

    private static RegisterRequest ValidRegister(string designation = "Student") => new()
    {
        Name = "Amy",
        DateOfBirth = new DateTime(2000, 1, 15),
        Designation = designation,
        Email = "Amy@Test.com",
        Password = "secret1"
    };

    // ---------- Register ----------

    [Fact]
    public async Task Register_ValidRequest_Returns201_AndStoresHashedPassword()
    {
        _users.Setup(u => u.EmailExistsAsync(It.IsAny<string>())).ReturnsAsync(false);
        User? saved = null;
        _users.Setup(u => u.CreateAsync(It.IsAny<User>()))
              .Callback<User>(u => saved = u)
              .ReturnsAsync(5);

        var result = await CreateController().Register(ValidRegister());

        Assert.Equal(201, Assert.IsType<ObjectResult>(result).StatusCode);
        Assert.NotNull(saved);
        Assert.Equal("amy@test.com", saved!.Email);
        Assert.NotEqual("secret1", saved.PasswordHash);
        Assert.True(BCryptNet.Verify("secret1", saved.PasswordHash));
    }

    [Fact]
    public async Task Register_InvalidDesignation_ReturnsBadRequest()
    {
        var result = await CreateController().Register(ValidRegister(designation: "Principal"));

        Assert.IsType<BadRequestObjectResult>(result);
        _users.Verify(u => u.CreateAsync(It.IsAny<User>()), Times.Never);
    }

    [Fact]
    public async Task Register_NullBody_ReturnsBadRequest()
    {
        var result = await CreateController().Register(null);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Register_MissingDateOfBirth_ReturnsBadRequest()
    {
        var request = ValidRegister();
        request.DateOfBirth = default;   // 0001-01-01, what the API receives when the field is missing

        var result = await CreateController().Register(request);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ReturnsConflict()
    {
        _users.Setup(u => u.EmailExistsAsync("amy@test.com")).ReturnsAsync(true);

        var result = await CreateController().Register(ValidRegister());

        Assert.IsType<ConflictObjectResult>(result);
    }

    [Fact]
    public async Task Register_WhenDatabaseFails_Returns500()
    {
        _users.Setup(u => u.EmailExistsAsync(It.IsAny<string>())).ThrowsAsync(new DbUpdateException("db down"));

        var result = await CreateController().Register(ValidRegister());

        Assert.Equal(500, Assert.IsType<ObjectResult>(result).StatusCode);
    }

    // ---------- Login ----------

    [Fact]
    public async Task Login_UnknownEmail_ReturnsUnauthorized()
    {
        _users.Setup(u => u.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync((User?)null);

        var result = await CreateController().Login(new LoginRequest { Email = "nobody@test.com", Password = "x" });

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Fact]
    public async Task Login_WrongPassword_ReturnsUnauthorized()
    {
        _users.Setup(u => u.GetByEmailAsync("amy@test.com")).ReturnsAsync(new User
        {
            UserId = 5, Name = "Amy", Email = "amy@test.com", Designation = Roles.Student,
            PasswordHash = BCryptNet.HashPassword("secret1")
        });

        var result = await CreateController().Login(new LoginRequest { Email = "amy@test.com", Password = "wrong" });

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Fact]
    public async Task Login_ValidCredentials_ReturnsTokenRoleAndDateOfBirth()
    {
        _users.Setup(u => u.GetByEmailAsync("tina@test.com")).ReturnsAsync(new User
        {
            UserId = 2, Name = "Tina", Email = "tina@test.com", Designation = Roles.Teacher,
            DateOfBirth = new DateTime(1990, 4, 10),
            PasswordHash = BCryptNet.HashPassword("secret1")
        });
        _tokens.Setup(t => t.CreateToken(It.IsAny<User>())).Returns(("jwt-token", DateTime.UtcNow.AddHours(1)));

        var result = await CreateController().Login(new LoginRequest { Email = "Tina@Test.com", Password = "secret1" });

        var body = Assert.IsType<AuthResponse>(Assert.IsType<OkObjectResult>(result).Value);
        Assert.Equal("jwt-token", body.Token);
        Assert.Equal(Roles.Teacher, body.Role);
        Assert.Equal("1990-04-10", body.DateOfBirth);
    }

    [Fact]
    public async Task Login_EmptyPassword_ReturnsBadRequest()
    {
        var result = await CreateController().Login(new LoginRequest { Email = "a@b.com", Password = "" });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    // ---------- Forgot password (reset) ----------

    [Fact]
    public async Task ResetPassword_MatchingEmailAndDob_UpdatesHashedPassword()
    {
        _users.Setup(u => u.GetByEmailAsync("amy@test.com")).ReturnsAsync(new User
        {
            UserId = 5, Email = "amy@test.com", DateOfBirth = new DateTime(2000, 1, 15), PasswordHash = "old"
        });
        string? newHash = null;
        _users.Setup(u => u.UpdatePasswordAsync(5, It.IsAny<string>()))
              .Callback<int, string>((_, hash) => newHash = hash)
              .ReturnsAsync(true);

        var result = await CreateController().ResetPassword(new ResetPasswordRequest
        {
            Email = "Amy@Test.com", DateOfBirth = new DateTime(2000, 1, 15), NewPassword = "brandNew1"
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(newHash);
        Assert.True(BCryptNet.Verify("brandNew1", newHash));
    }

    [Fact]
    public async Task ResetPassword_WrongDateOfBirth_ReturnsBadRequest_AndDoesNotUpdate()
    {
        _users.Setup(u => u.GetByEmailAsync("amy@test.com")).ReturnsAsync(new User
        {
            UserId = 5, Email = "amy@test.com", DateOfBirth = new DateTime(2000, 1, 15)
        });

        var result = await CreateController().ResetPassword(new ResetPasswordRequest
        {
            Email = "amy@test.com", DateOfBirth = new DateTime(1999, 12, 31), NewPassword = "brandNew1"
        });

        Assert.IsType<BadRequestObjectResult>(result);
        _users.Verify(u => u.UpdatePasswordAsync(It.IsAny<int>(), It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task ResetPassword_UnknownEmail_ReturnsBadRequest()
    {
        _users.Setup(u => u.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync((User?)null);

        var result = await CreateController().ResetPassword(new ResetPasswordRequest
        {
            Email = "ghost@test.com", DateOfBirth = new DateTime(2000, 1, 15), NewPassword = "brandNew1"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task ResetPassword_ShortPassword_ReturnsBadRequest()
    {
        var result = await CreateController().ResetPassword(new ResetPasswordRequest
        {
            Email = "amy@test.com", DateOfBirth = new DateTime(2000, 1, 15), NewPassword = "123"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task ResetPassword_WhenDatabaseFails_Returns500()
    {
        _users.Setup(u => u.GetByEmailAsync(It.IsAny<string>())).ThrowsAsync(new DbUpdateException("db down"));

        var result = await CreateController().ResetPassword(new ResetPasswordRequest
        {
            Email = "amy@test.com", DateOfBirth = new DateTime(2000, 1, 15), NewPassword = "brandNew1"
        });

        Assert.Equal(500, Assert.IsType<ObjectResult>(result).StatusCode);
    }
}
