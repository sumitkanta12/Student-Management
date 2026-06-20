namespace CoachingIMS.Domain.Entities;

public enum FeeStatus { Pending, Paid, Overdue }

public class FeeRecord
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public decimal Amount { get; set; }
    public DateTime DueDate { get; set; }
    public FeeStatus Status { get; set; } = FeeStatus.Pending;

    public Student Student { get; set; } = null!;
    public ICollection<Payment> Payments { get; set; } = [];
}
