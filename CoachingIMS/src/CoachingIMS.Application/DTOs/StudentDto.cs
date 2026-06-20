namespace CoachingIMS.Application.DTOs;

public record StudentDto(
    Guid Id,
    string Name,
    string Phone,
    string Email,
    Guid BatchId,
    string BatchName,
    string CourseName,
    DateTime EnrollDate,
    bool IsActive
);

public record EnrollStudentRequest(
    string Name,
    string Phone,
    string Email,
    Guid BatchId,
    DateTime EnrollDate
);

public record UpdateStudentRequest(
    string Name,
    string Phone,
    string Email,
    Guid BatchId,
    bool IsActive
);
