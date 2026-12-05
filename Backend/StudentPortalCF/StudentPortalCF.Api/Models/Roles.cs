namespace StudentPortalCF.Api.Models;

public static class Roles
{
    public const string Teacher = "Teacher";
    public const string Student = "Student";

    public static string? Normalize(string? value)
    {
        if (string.Equals(value?.Trim(), Teacher, StringComparison.OrdinalIgnoreCase)) return Teacher;
        if (string.Equals(value?.Trim(), Student, StringComparison.OrdinalIgnoreCase)) return Student;
        return null;
    }
}
