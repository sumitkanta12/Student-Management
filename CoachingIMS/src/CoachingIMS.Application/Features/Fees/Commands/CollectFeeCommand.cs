using CoachingIMS.Application.Common;
using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using FluentValidation;
using MediatR;

namespace CoachingIMS.Application.Features.Fees.Commands;

public record CollectFeeCommand(CollectFeeRequest Data) : IRequest<Guid>;

public class CollectFeeValidator : AbstractValidator<CollectFeeCommand>
{
    public CollectFeeValidator()
    {
        RuleFor(x => x.Data.FeeRecordId).NotEmpty();
        RuleFor(x => x.Data.PaidAmount).GreaterThan(0);
        RuleFor(x => x.Data.Mode).NotEmpty().Must(m => new[] { "Cash", "Online", "Cheque" }.Contains(m))
            .WithMessage("Mode must be Cash, Online, or Cheque");
    }
}

public class CollectFeeHandler(IAppDbContext db) : IRequestHandler<CollectFeeCommand, Guid>
{
    public async Task<Guid> Handle(CollectFeeCommand request, CancellationToken ct)
    {
        var feeRecord = await db.FeeRecords.FindAsync([request.Data.FeeRecordId], ct)
            ?? throw new NotFoundException(nameof(FeeRecord), request.Data.FeeRecordId);

        var mode = Enum.Parse<PaymentMode>(request.Data.Mode, ignoreCase: true);
        var payment = new Payment
        {
            Id = Guid.NewGuid(),
            FeeRecordId = feeRecord.Id,
            PaidAmount = request.Data.PaidAmount,
            PaidDate = DateTime.UtcNow,
            Mode = mode
        };

        feeRecord.Status = FeeStatus.Paid;
        db.Payments.Add(payment);
        await db.SaveChangesAsync(ct);
        return payment.Id;
    }
}
