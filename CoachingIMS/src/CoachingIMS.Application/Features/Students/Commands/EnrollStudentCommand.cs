using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Students.Commands;

public record EnrollStudentCommand(EnrollStudentRequest Data) : IRequest<Guid>;

public class EnrollStudentValidator : AbstractValidator<EnrollStudentCommand>
{
    public EnrollStudentValidator()
    {
        RuleFor(x => x.Data.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Data.Phone).NotEmpty().MaximumLength(15);
        RuleFor(x => x.Data.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Data.BatchId).NotEmpty();
    }
}

public class EnrollStudentHandler(IAppDbContext db) : IRequestHandler<EnrollStudentCommand, Guid>
{
    public async Task<Guid> Handle(EnrollStudentCommand request, CancellationToken ct)
    {
        var batch = await db.Batches.Include(b => b.Course)
            .FirstOrDefaultAsync(b => b.Id == request.Data.BatchId, ct)
            ?? throw new NotFoundException(nameof(Batch), request.Data.BatchId);

        var student = new Student
        {
            Id = Guid.NewGuid(),
            Name = request.Data.Name,
            Phone = request.Data.Phone,
            Email = request.Data.Email,
            BatchId = request.Data.BatchId,
            EnrollDate = request.Data.EnrollDate == default ? DateTime.UtcNow : request.Data.EnrollDate,
            IsActive = true
        };

        var monthlyFee = batch.Course.TotalFee / batch.Course.DurationMonths;
        for (int i = 0; i < batch.Course.DurationMonths; i++)
        {
            student.FeeRecords.Add(new FeeRecord
            {
                Id = Guid.NewGuid(),
                Amount = monthlyFee,
                DueDate = student.EnrollDate.AddMonths(i + 1),
                Status = FeeStatus.Pending
            });
        }

        db.Students.Add(student);
        await db.SaveChangesAsync(ct);
        return student.Id;
    }
}
