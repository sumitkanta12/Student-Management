namespace CoachingIMS.Application.DTOs;

public record BatchDto(
    Guid Id,
    string Name,
    Guid CourseId,
    string CourseName,
    DateTime StartDate,
    string StartTime,
    string TeacherName,
    int StudentCount
);

public record CreateBatchRequest(
    string Name,
    Guid CourseId,
    DateTime StartDate,
    TimeSpan StartTime,
    string TeacherName
);

public record UpdateBatchRequest(
    string Name,
    Guid CourseId,
    DateTime StartDate,
    TimeSpan StartTime,
    string TeacherName
);

public record CourseDto(Guid Id, string Name, int DurationMonths, decimal TotalFee);
