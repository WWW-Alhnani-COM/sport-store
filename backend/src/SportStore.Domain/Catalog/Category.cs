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

    public void Update(string name, string? nameAr, string slug, string? description, string? descriptionAr, string? imageUrl, int sortOrder, bool isActive)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 120) throw new ArgumentException("A valid category name is required.", nameof(name));
        if (string.IsNullOrWhiteSpace(slug) || slug.Trim().Length > 140) throw new ArgumentException("A valid category slug is required.", nameof(slug));
        Name = name.Trim();
        NameAr = string.IsNullOrWhiteSpace(nameAr) ? null : nameAr.Trim();
        Slug = slug.Trim().ToLowerInvariant();
        Description = description;
        DescriptionAr = descriptionAr;
        ImageUrl = imageUrl;
        SortOrder = sortOrder;
        IsActive = isActive;
    }

    public Category(string name, string slug, string? description = null)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Category name is required.", nameof(name));
        if (string.IsNullOrWhiteSpace(slug)) throw new ArgumentException("Category slug is required.", nameof(slug));
        Name = name.Trim();
        Slug = slug.Trim().ToLowerInvariant();
        Description = description;
    }
}
