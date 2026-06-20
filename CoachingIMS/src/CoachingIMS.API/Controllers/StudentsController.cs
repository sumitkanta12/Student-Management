using CoachingIMS.Application.DTOs;
using CoachingIMS.Application.Features.Students.Commands;
using CoachingIMS.Application.Features.Students.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoachingIMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StudentsController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await sender.Send(new GetAllStudentsQuery(), ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct) =>
        Ok(await sender.Send(new GetStudentByIdQuery(id), ct));

    [HttpPost]
    public async Task<IActionResult> Enroll([FromBody] EnrollStudentRequest request, CancellationToken ct)
    {
        var id = await sender.Send(new EnrollStudentCommand(request), ct);
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateStudentRequest request, CancellationToken ct)
    {
        await sender.Send(new UpdateStudentCommand(id, request), ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await sender.Send(new DeleteStudentCommand(id), ct);
        return NoContent();
    }
}
