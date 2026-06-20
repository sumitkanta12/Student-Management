using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Students.Queries;

public record GetStudentByIdQuery(Guid Id) : IRequest<StudentDto>;

public class GetStudentByIdHandler(IAppDbContext db) : IRequestHandler<GetStudentByIdQuery, StudentDto>
{
    public async Task<StudentDto> Handle(GetStudentByIdQuery request, CancellationToken ct)
    {
        var s = await db.Students
            .Include(s => s.Batch).ThenInclude(b => b.Course)
            .FirstOrDefaultAsync(s => s.Id == request.Id, ct)
            ?? throw new NotFoundException(nameof(Student), request.Id);

        return new StudentDto(s.Id, s.Name, s.Phone, s.Email,
            s.BatchId, s.Batch.Name, s.Batch.Course.Name, s.EnrollDate, s.IsActive);
    }
}
