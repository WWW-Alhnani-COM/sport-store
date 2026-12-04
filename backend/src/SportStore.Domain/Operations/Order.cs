namespace SportStore.Domain.Operations;

public sealed class Order
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string OrderNumber { get; private set; } = string.Empty;
    public string CustomerName { get; private set; } = string.Empty;
    public string? CustomerEmail { get; private set; }
    public string? CustomerPhone { get; private set; }
    public string? ShippingRecipientName { get; private set; }
    public string? ShippingPhone { get; private set; }
    public string? ShippingAddressLine1 { get; private set; }
    public string? ShippingAddressLine2 { get; private set; }
    public string? ShippingCity { get; private set; }
    public string? ShippingRegion { get; private set; }
    public string? ShippingPostalCode { get; private set; }
    public string? ShippingCountry { get; private set; }
    public string Status { get; private set; } = "Pending";
    public string PaymentStatus { get; private set; } = "PendingPayment";
    public string Currency { get; private set; } = "USD";
    public decimal Subtotal { get; private set; }
    public decimal ShippingAmount { get; private set; }
    public decimal DiscountAmount { get; private set; }
    public string? CouponCode { get; private set; }
    public decimal Total { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public List<OrderItem> Items { get; private set; } = new();

    private Order() { }
    public Order(string customerName, string? customerEmail, string? customerPhone, string currency, decimal subtotal, decimal shippingAmount, IReadOnlyCollection<OrderItem> items, string? shippingRecipientName = null, string? shippingPhone = null, string? shippingAddressLine1 = null, string? shippingAddressLine2 = null, string? shippingCity = null, string? shippingRegion = null, string? shippingPostalCode = null, string? shippingCountry = null, decimal discountAmount = 0m, string? couponCode = null)
    {
        OrderNumber = "SS-" + DateTimeOffset.UtcNow.ToString("yyyyMMdd") + "-" + Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        CustomerName = customerName.Trim(); CustomerEmail = string.IsNullOrWhiteSpace(customerEmail) ? null : customerEmail.Trim();
        CustomerPhone = string.IsNullOrWhiteSpace(customerPhone) ? null : customerPhone.Trim(); Currency = currency.Trim().ToUpperInvariant();
        Subtotal = subtotal; ShippingAmount = shippingAmount; DiscountAmount = discountAmount; CouponCode = string.IsNullOrWhiteSpace(couponCode) ? null : couponCode.Trim().ToUpperInvariant(); Total = subtotal + shippingAmount - discountAmount; Status = "Pending"; PaymentStatus = "PendingPayment"; Items = items.ToList();
        ShippingRecipientName = shippingRecipientName; ShippingPhone = shippingPhone; ShippingAddressLine1 = shippingAddressLine1;
        ShippingAddressLine2 = shippingAddressLine2; ShippingCity = shippingCity; ShippingRegion = shippingRegion;
        ShippingPostalCode = shippingPostalCode; ShippingCountry = shippingCountry;
    }
    public void UpdateStatus(string status) => Status = status;
}
