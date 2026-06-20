using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Features.Fees.Queries;

public record GetFeeHistoryQuery(Guid? StudentId) : IRequest<List<FeeDto>>;

public class GetFeeHistoryHandler(IAppDbContext db) : IRequestHandler<GetFeeHistoryQuery, List<FeeDto>>
{
    public async Task<List<FeeDto>> Handle(GetFeeHistoryQuery request, CancellationToken ct)
    {
        var query = db.FeeRecords
            .Include(f => f.Student)
            .Include(f => f.Payments)
            .AsQueryable();

        if (request.StudentId.HasValue)
            query = query.Where(f => f.StudentId == request.StudentId.Value);

        return await query
            .OrderByDescending(f => f.DueDate)
            .Select(f => new FeeDto(
                f.Id, f.StudentId, f.Student.Name,
                f.Amount, f.DueDate, f.Status.ToString(),
                f.Payments.Select(p => new PaymentDto(p.Id, p.PaidAmount, p.PaidDate, p.Mode.ToString())).ToList()))
            .ToListAsync(ct);
    }
}
