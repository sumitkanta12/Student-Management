namespace CoachingIMS.Application.DTOs;

public record PaymentDto(
    Guid Id,
    decimal PaidAmount,
    DateTime PaidDate,
    string Mode
);

public record FeeDto(
    Guid Id,
    Guid StudentId,
    string StudentName,
    decimal Amount,
    DateTime DueDate,
    string Status,
    List<PaymentDto> Payments
);

public record CollectFeeRequest(
    Guid FeeRecordId,
    decimal PaidAmount,
    string Mode
);

public record ApplyDiscountRequest(
    Guid FeeRecordId,
    decimal DiscountAmount
);
