using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using FluentValidation;
using MediatR;

namespace CoachingIMS.Application.Features.Students.Commands;

public record UpdateStudentCommand(Guid Id, UpdateStudentRequest Data) : IRequest;

public class UpdateStudentValidator : AbstractValidator<UpdateStudentCommand>
{
    public UpdateStudentValidator()
    {
        RuleFor(x => x.Data.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Data.Phone).NotEmpty().MaximumLength(15);
        RuleFor(x => x.Data.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Data.BatchId).NotEmpty();
    }
}

public class UpdateStudentHandler(IAppDbContext db) : IRequestHandler<UpdateStudentCommand>
{
    public async Task Handle(UpdateStudentCommand request, CancellationToken ct)
    {
        var student = await db.Students.FindAsync([request.Id], ct)
            ?? throw new NotFoundException(nameof(Student), request.Id);

        student.Name = request.Data.Name;
        student.Phone = request.Data.Phone;
        student.Email = request.Data.Email;
        student.BatchId = request.Data.BatchId;
        student.IsActive = request.Data.IsActive;

        await db.SaveChangesAsync(ct);
    }
}
