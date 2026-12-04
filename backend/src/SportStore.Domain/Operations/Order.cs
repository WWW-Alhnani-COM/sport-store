namespace SportStore.Domain.Operations;

public sealed class Order
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string OrderNumber { get; private set; } = string.Empty;
    public string CustomerName { get; private set; } = string.Empty;
    public string? CustomerEmail { get; private set; }
    public string? CustomerPhone { get; private set; }
    public string Status { get; private set; } = "Pending";
    public string PaymentStatus { get; private set; } = "PendingPayment";
    public string Currency { get; private set; } = "USD";
    public decimal Subtotal { get; private set; }
    public decimal ShippingAmount { get; private set; }
    public decimal Total { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public List<OrderItem> Items { get; private set; } = new();

    private Order() { }
    public void UpdateStatus(string status) => Status = status;
}
