using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using FluentValidation;
using MediatR;

namespace CoachingIMS.Application.Features.Batches.Commands;

public record CreateBatchCommand(CreateBatchRequest Data) : IRequest<Guid>;

public class CreateBatchValidator : AbstractValidator<CreateBatchCommand>
{
    public CreateBatchValidator()
    {
        RuleFor(x => x.Data.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Data.CourseId).NotEmpty();
        RuleFor(x => x.Data.TeacherName).NotEmpty().MaximumLength(200);
    }
}

public class CreateBatchHandler(IAppDbContext db) : IRequestHandler<CreateBatchCommand, Guid>
{
    public async Task<Guid> Handle(CreateBatchCommand request, CancellationToken ct)
    {
        var batch = new Batch
        {
            Id = Guid.NewGuid(),
            Name = request.Data.Name,
            CourseId = request.Data.CourseId,
            StartDate = request.Data.StartDate,
            StartTime = request.Data.StartTime,
            TeacherName = request.Data.TeacherName
        };
        db.Batches.Add(batch);
        await db.SaveChangesAsync(ct);
        return batch.Id;
    }
}

public record UpdateBatchCommand(Guid Id, UpdateBatchRequest Data) : IRequest;

public class UpdateBatchHandler(IAppDbContext db) : IRequestHandler<UpdateBatchCommand>
{
    public async Task Handle(UpdateBatchCommand request, CancellationToken ct)
    {
        var batch = await db.Batches.FindAsync([request.Id], ct)
            ?? throw new NotFoundException(nameof(Batch), request.Id);

        batch.Name = request.Data.Name;
        batch.CourseId = request.Data.CourseId;
        batch.StartDate = request.Data.StartDate;
        batch.StartTime = request.Data.StartTime;
        batch.TeacherName = request.Data.TeacherName;
        await db.SaveChangesAsync(ct);
    }
}

public record DeleteBatchCommand(Guid Id) : IRequest;

public class DeleteBatchHandler(IAppDbContext db) : IRequestHandler<DeleteBatchCommand>
{
    public async Task Handle(DeleteBatchCommand request, CancellationToken ct)
    {
        var batch = await db.Batches.FindAsync([request.Id], ct)
            ?? throw new NotFoundException(nameof(Batch), request.Id);

        db.Batches.Remove(batch);
        await db.SaveChangesAsync(ct);
    }
}
