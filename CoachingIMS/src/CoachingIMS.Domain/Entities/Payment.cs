namespace CoachingIMS.Domain.Entities;

public enum PaymentMode { Cash, Online, Cheque }

public class Payment
{
    public Guid Id { get; set; }
    public Guid FeeRecordId { get; set; }
    public decimal PaidAmount { get; set; }
    public DateTime PaidDate { get; set; }
    public PaymentMode Mode { get; set; }

    public FeeRecord FeeRecord { get; set; } = null!;
}
