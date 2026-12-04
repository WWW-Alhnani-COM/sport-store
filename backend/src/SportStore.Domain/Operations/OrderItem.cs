namespace SportStore.Domain.Operations;

public sealed class OrderItem
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid OrderId { get; private set; }
    public Guid? ProductId { get; private set; }
    public Guid? VariantId { get; private set; }
    public string? VariantName { get; private set; }
    public string ProductName { get; private set; } = string.Empty;
    public string Sku { get; private set; } = string.Empty;
    public int Quantity { get; private set; }
    public decimal UnitPrice { get; private set; }
    public decimal LineTotal { get; private set; }
    private OrderItem() { }
    public OrderItem(Guid? productId, string productName, string sku, int quantity, decimal unitPrice, Guid? variantId = null, string? variantName = null)
    {
        if (quantity < 1) throw new ArgumentOutOfRangeException(nameof(quantity));
        if (unitPrice < 0) throw new ArgumentOutOfRangeException(nameof(unitPrice));
        ProductId = productId; VariantId = variantId; VariantName = variantName; ProductName = productName; Sku = sku; Quantity = quantity; UnitPrice = unitPrice; LineTotal = unitPrice * quantity;
    }
}
