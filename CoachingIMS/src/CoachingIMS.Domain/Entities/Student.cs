namespace CoachingIMS.Domain.Entities;

public class Student
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public Guid BatchId { get; set; }
    public DateTime EnrollDate { get; set; }
    public bool IsActive { get; set; } = true;

    public Batch Batch { get; set; } = null!;
    public ICollection<FeeRecord> FeeRecords { get; set; } = [];
}
