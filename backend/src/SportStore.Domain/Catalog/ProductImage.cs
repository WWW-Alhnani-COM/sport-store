namespace SportStore.Domain.Catalog;

public sealed class ProductImage
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid ProductId { get; private set; }
    public string Url { get; private set; } = string.Empty;
    public int SortOrder { get; private set; }
    public bool IsPrimary { get; private set; }

    private ProductImage() { }

    public ProductImage(Guid productId, string url, int sortOrder, bool isPrimary)
    {
        ProductId = productId;
        Url = url.Trim();
        SortOrder = sortOrder;
        IsPrimary = isPrimary;
    }
}
