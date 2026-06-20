using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Students.Queries;

public record GetAllStudentsQuery : IRequest<List<StudentDto>>;

public class GetAllStudentsHandler(IAppDbContext db) : IRequestHandler<GetAllStudentsQuery, List<StudentDto>>
{
    public async Task<List<StudentDto>> Handle(GetAllStudentsQuery request, CancellationToken ct) =>
        await db.Students
            .Include(s => s.Batch).ThenInclude(b => b.Course)
            .Select(s => new StudentDto(
                s.Id, s.Name, s.Phone, s.Email,
                s.BatchId, s.Batch.Name, s.Batch.Course.Name,
                s.EnrollDate, s.IsActive))
            .ToListAsync(ct);
}
