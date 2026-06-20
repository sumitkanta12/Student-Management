using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Batches.Queries;

public record GetAllBatchesQuery : IRequest<List<BatchDto>>;

public class GetAllBatchesHandler(IAppDbContext db) : IRequestHandler<GetAllBatchesQuery, List<BatchDto>>
{
    public async Task<List<BatchDto>> Handle(GetAllBatchesQuery request, CancellationToken ct) =>
        await db.Batches
            .Include(b => b.Course)
            .Include(b => b.Students)
            .Select(b => new BatchDto(
                b.Id, b.Name, b.CourseId, b.Course.Name,
                b.StartDate, b.StartTime.ToString(@"hh\:mm"),
                b.TeacherName, b.Students.Count))
            .ToListAsync(ct);
}

public record GetAllCoursesQuery : IRequest<List<CourseDto>>;

public class GetAllCoursesHandler(IAppDbContext db) : IRequestHandler<GetAllCoursesQuery, List<CourseDto>>
{
    public async Task<List<CourseDto>> Handle(GetAllCoursesQuery request, CancellationToken ct) =>
        await db.Courses
            .Select(c => new CourseDto(c.Id, c.Name, c.DurationMonths, c.TotalFee))
            .ToListAsync(ct);
}
