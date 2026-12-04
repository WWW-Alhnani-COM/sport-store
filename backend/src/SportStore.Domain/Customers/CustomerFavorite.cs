namespace SportStore.Domain.Customers;

public sealed class CustomerFavorite
{
    public Guid CustomerId { get; private set; }
    public Guid ProductId { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private CustomerFavorite() { }

    public CustomerFavorite(Guid customerId, Guid productId)
    {
        CustomerId = customerId;
        ProductId = productId;
    }
}
