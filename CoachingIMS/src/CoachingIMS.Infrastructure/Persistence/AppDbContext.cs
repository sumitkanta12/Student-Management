using CoachingIMS.Application.Interfaces;
using CoachingIMS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CoachingIMS.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<FeeRecord> FeeRecords => Set<FeeRecord>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        base.OnModelCreating(model);

        // Course
        model.Entity<Course>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.TotalFee).HasColumnType("decimal(18,2)");
        });

        // Batch
        model.Entity<Batch>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.TeacherName).IsRequired().HasMaxLength(200);
            e.HasOne(x => x.Course)
                .WithMany(c => c.Batches)
                .HasForeignKey(x => x.CourseId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Student
        model.Entity<Student>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.Phone).IsRequired().HasMaxLength(15);
            e.Property(x => x.Email).IsRequired().HasMaxLength(200);
            e.HasIndex(x => x.Email).IsUnique();
            e.HasOne(x => x.Batch)
                .WithMany(b => b.Students)
                .HasForeignKey(x => x.BatchId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // FeeRecord
        model.Entity<FeeRecord>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Amount).HasColumnType("decimal(18,2)");
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.HasOne(x => x.Student)
                .WithMany(s => s.FeeRecords)
                .HasForeignKey(x => x.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Payment
        model.Entity<Payment>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.PaidAmount).HasColumnType("decimal(18,2)");
            e.Property(x => x.Mode).HasConversion<string>().HasMaxLength(20);
            e.HasOne(x => x.FeeRecord)
                .WithMany(f => f.Payments)
                .HasForeignKey(x => x.FeeRecordId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Seed data
        var mathCourseId = new Guid("11111111-1111-1111-1111-111111111111");
        var scienceCourseId = new Guid("22222222-2222-2222-2222-222222222222");
        var batchAId = new Guid("33333333-3333-3333-3333-333333333333");

        model.Entity<Course>().HasData(
            new Course { Id = mathCourseId, Name = "Mathematics", DurationMonths = 12, TotalFee = 12000 },
            new Course { Id = scienceCourseId, Name = "Science", DurationMonths = 10, TotalFee = 10000 }
        );

        model.Entity<Batch>().HasData(
            new Batch
            {
                Id = batchAId,
                Name = "Batch A - Morning",
                CourseId = mathCourseId,
                StartDate = new DateTime(2024, 1, 1),
                StartTime = new TimeSpan(8, 0, 0),
                TeacherName = "Rajesh Kumar"
            }
        );
    }
}
