namespace CoachingIMS.Domain.Entities;

public class Batch
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public Guid CourseId { get; set; }
    public DateTime StartDate { get; set; }
    public TimeSpan StartTime { get; set; }
    public string TeacherName { get; set; } = string.Empty;

    public Course Course { get; set; } = null!;
    public ICollection<Student> Students { get; set; } = [];
}
