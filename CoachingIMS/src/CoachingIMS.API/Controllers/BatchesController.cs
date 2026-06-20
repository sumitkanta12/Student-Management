using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Features.Batches.Commands;
using CoachingIMS.Application.Features.Batches.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoachingIMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BatchesController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await sender.Send(new GetAllBatchesQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBatchRequest request, CancellationToken ct)
    {
        var id = await sender.Send(new CreateBatchCommand(request), ct);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateBatchRequest request, CancellationToken ct)
    {
        await sender.Send(new UpdateBatchCommand(id, request), ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await sender.Send(new DeleteBatchCommand(id), ct);
        return NoContent();
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CoursesController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await sender.Send(new GetAllCoursesQuery(), ct));
}
