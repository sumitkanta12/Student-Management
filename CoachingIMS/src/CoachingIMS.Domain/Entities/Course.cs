namespace CoachingIMS.Domain.Entities;

public class Course
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DurationMonths { get; set; }
    public decimal TotalFee { get; set; }

    public ICollection<Batch> Batches { get; set; } = [];
}
