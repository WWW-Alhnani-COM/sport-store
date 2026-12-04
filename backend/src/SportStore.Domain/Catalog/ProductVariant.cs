namespace SportStore.Domain.Catalog;

public sealed class ProductVariant
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid ProductId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string? NameAr { get; private set; }
    public string Sku { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public int StockQuantity { get; private set; }
    public bool IsActive { get; private set; }

    private ProductVariant() { }

    public ProductVariant(Guid productId, string name, string? nameAr, string sku, decimal price, int stockQuantity, bool isActive)
    {
        if (price < 0) throw new ArgumentOutOfRangeException(nameof(price));
        if (stockQuantity < 0) throw new ArgumentOutOfRangeException(nameof(stockQuantity));
        ProductId = productId;
        Name = name.Trim();
        NameAr = string.IsNullOrWhiteSpace(nameAr) ? null : nameAr.Trim();
        Sku = sku.Trim().ToUpperInvariant();
        Price = price;
        StockQuantity = stockQuantity;
        IsActive = isActive;
    }

    public void AdjustStock(int quantityChange)
    {
        if (StockQuantity + quantityChange < 0) throw new InvalidOperationException("Variant stock cannot become negative.");
        StockQuantity += quantityChange;
    }
}
