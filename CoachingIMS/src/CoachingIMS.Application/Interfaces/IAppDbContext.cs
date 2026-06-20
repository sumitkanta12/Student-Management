using CoachingIMS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<Course> Courses { get; }
    DbSet<Batch> Batches { get; }
    DbSet<Student> Students { get; }
    DbSet<FeeRecord> FeeRecords { get; }
    DbSet<Payment> Payments { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
