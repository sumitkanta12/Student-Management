using CoachingIMS.Application.Common;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Students.Commands;

public record DeleteStudentCommand(Guid Id) : IRequest;

public class DeleteStudentHandler(IAppDbContext db) : IRequestHandler<DeleteStudentCommand>
{
    public async Task Handle(DeleteStudentCommand request, CancellationToken ct)
    {
        var student = await db.Students.FindAsync([request.Id], ct)
            ?? throw new NotFoundException(nameof(Student), request.Id);

        var feeIds = await db.FeeRecords
            .Where(f => f.StudentId == request.Id)
            .Select(f => f.Id)
            .ToListAsync(ct);

        if (feeIds.Count > 0)
        {
            var payments = await db.Payments
                .Where(p => feeIds.Contains(p.FeeRecordId))
                .ToListAsync(ct);
            db.Payments.RemoveRange(payments);

            var feeRecords = await db.FeeRecords
                .Where(f => f.StudentId == request.Id)
                .ToListAsync(ct);
            db.FeeRecords.RemoveRange(feeRecords);
        }

        db.Students.Remove(student);
        await db.SaveChangesAsync(ct);
    }
}
