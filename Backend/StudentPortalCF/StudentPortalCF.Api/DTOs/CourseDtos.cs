using System.ComponentModel.DataAnnotations;
using StudentPortalCF.Api.Models;

namespace StudentPortalCF.Api.DTOs;

public class CourseRequest
{
    [Required, StringLength(150)]
    public string Title { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [Range(1, 10)]
    public int Credits { get; set; }
}

/// <summary>Flat shape returned to the client (avoids circular User/Course JSON).</summary>
public class CourseResponse
{
    public int CourseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Credits { get; set; }
    public int? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; }

    public static CourseResponse From(Course course) => new()
    {
        CourseId = course.CourseId,
        Title = course.Title,
        Description = course.Description,
        Credits = course.Credits,
        CreatedBy = course.CreatedBy,
        CreatedByName = course.Creator?.Name,
        CreatedAt = course.CreatedAt
    };
}
