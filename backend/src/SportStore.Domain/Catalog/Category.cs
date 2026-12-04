namespace SportStore.Domain.Catalog;

public sealed class Category
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Name { get; private set; } = string.Empty;
    public string? NameAr { get; private set; }
    public string Slug { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public string? DescriptionAr { get; private set; }
    public string? ImageUrl { get; private set; }
    public Guid? ParentCategoryId { get; private set; }
    public bool IsActive { get; private set; } = true;
    public int SortOrder { get; private set; }

    private Category() { }

    public Category(string name, string slug, string? description = null)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Category name is required.", nameof(name));
        if (string.IsNullOrWhiteSpace(slug)) throw new ArgumentException("Category slug is required.", nameof(slug));
        Name = name.Trim();
        Slug = slug.Trim().ToLowerInvariant();
        Description = description;
    }
}
