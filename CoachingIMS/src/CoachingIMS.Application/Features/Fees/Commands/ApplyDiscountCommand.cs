using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using FluentValidation;
using MediatR;

namespace CoachingIMS.Application.Features.Fees.Commands;

public record ApplyDiscountCommand(ApplyDiscountRequest Data) : IRequest;

public class ApplyDiscountValidator : AbstractValidator<ApplyDiscountCommand>
{
    public ApplyDiscountValidator()
    {
        RuleFor(x => x.Data.FeeRecordId).NotEmpty();
        RuleFor(x => x.Data.DiscountAmount).GreaterThan(0);
    }
}

public class ApplyDiscountHandler(IAppDbContext db) : IRequestHandler<ApplyDiscountCommand>
{
    public async Task Handle(ApplyDiscountCommand request, CancellationToken ct)
    {
        var feeRecord = await db.FeeRecords.FindAsync([request.Data.FeeRecordId], ct)
            ?? throw new NotFoundException(nameof(FeeRecord), request.Data.FeeRecordId);

        feeRecord.Amount = Math.Max(0, feeRecord.Amount - request.Data.DiscountAmount);
        await db.SaveChangesAsync(ct);
    }
}
