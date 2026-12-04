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
    public Order(string customerName, string? customerEmail, string? customerPhone, string currency, decimal subtotal, decimal shippingAmount, IReadOnlyCollection<OrderItem> items)
    {
        OrderNumber = "SS-" + DateTimeOffset.UtcNow.ToString("yyyyMMdd") + "-" + Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        CustomerName = customerName.Trim(); CustomerEmail = string.IsNullOrWhiteSpace(customerEmail) ? null : customerEmail.Trim();
        CustomerPhone = string.IsNullOrWhiteSpace(customerPhone) ? null : customerPhone.Trim(); Currency = currency.Trim().ToUpperInvariant();
        Subtotal = subtotal; ShippingAmount = shippingAmount; Total = subtotal + shippingAmount; Status = "Pending"; PaymentStatus = "PendingPayment"; Items = items.ToList();
    }
    public void UpdateStatus(string status) => Status = status;
}
