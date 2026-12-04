namespace SportStore.Domain.Storefront;

public sealed class StoreContentPage
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Slug { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string? TitleAr { get; private set; }
    public string Body { get; private set; } = string.Empty;
    public string? BodyAr { get; private set; }
    public bool IsPublished { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private StoreContentPage() { }

    public StoreContentPage(string slug, string title, string? titleAr, string body, string? bodyAr, bool isPublished)
    {
        Update(slug, title, titleAr, body, bodyAr, isPublished);
    }

    public void Update(string slug, string title, string? titleAr, string body, string? bodyAr, bool isPublished)
    {
        Slug = slug.Trim().ToLowerInvariant();
        Title = title.Trim();
        TitleAr = string.IsNullOrWhiteSpace(titleAr) ? null : titleAr.Trim();
        Body = body.Trim();
        BodyAr = string.IsNullOrWhiteSpace(bodyAr) ? null : bodyAr.Trim();
        IsPublished = isPublished;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}
