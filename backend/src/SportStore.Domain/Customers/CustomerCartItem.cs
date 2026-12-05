namespace SportStore.Domain.Customers;

public sealed class CustomerCartItem
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid CustomerId { get; private set; }
    public Guid ProductId { get; private set; }
    public Guid? VariantId { get; private set; }
    public int Quantity { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private CustomerCartItem() { }

    public CustomerCartItem(Guid customerId, Guid productId, Guid? variantId, int quantity)
    {
        if (quantity is < 1 or > 99) throw new ArgumentOutOfRangeException(nameof(quantity));
        CustomerId = customerId;
        ProductId = productId;
        VariantId = variantId;
        Quantity = quantity;
    }
}
