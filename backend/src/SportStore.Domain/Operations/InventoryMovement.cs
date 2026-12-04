namespace SportStore.Domain.Operations;

public sealed class InventoryMovement
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid ProductId { get; private set; }
    public string ProductName { get; private set; } = string.Empty;
    public string Sku { get; private set; } = string.Empty;
    public int QuantityChange { get; private set; }
    public int StockAfter { get; private set; }
    public string Reason { get; private set; } = string.Empty;
    public string? Note { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private InventoryMovement() { }
    public InventoryMovement(Guid productId, string productName, string sku, int quantityChange,
        int stockAfter, string reason, string? note)
    {
        ProductId = productId; ProductName = productName; Sku = sku;
        QuantityChange = quantityChange; StockAfter = stockAfter;
        Reason = reason; Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
    }
}
