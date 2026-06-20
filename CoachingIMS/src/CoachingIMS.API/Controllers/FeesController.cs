using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Features.Fees.Commands;
using CoachingIMS.Application.Features.Fees.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoachingIMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FeesController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetHistory([FromQuery] Guid? studentId, CancellationToken ct) =>
        Ok(await sender.Send(new GetFeeHistoryQuery(studentId), ct));

    [HttpPost("collect")]
    public async Task<IActionResult> Collect([FromBody] CollectFeeRequest request, CancellationToken ct)
    {
        var id = await sender.Send(new CollectFeeCommand(request), ct);
        return Ok(new { id });
    }

    [HttpPost("discount")]
    public async Task<IActionResult> ApplyDiscount([FromBody] ApplyDiscountRequest request, CancellationToken ct)
    {
        await sender.Send(new ApplyDiscountCommand(request), ct);
        return NoContent();
    }
}
