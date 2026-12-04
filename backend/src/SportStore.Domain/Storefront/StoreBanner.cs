namespace SportStore.Domain.Storefront;

public sealed class StoreBanner
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Title { get; private set; } = string.Empty;
    public string? TitleAr { get; private set; }
    public string? Subtitle { get; private set; }
    public string? SubtitleAr { get; private set; }
    public string? ImageUrl { get; private set; }
    public string? MobileImageUrl { get; private set; }
    public string? LinkUrl { get; private set; }
    public int SortOrder { get; private set; }
    public bool IsActive { get; private set; }
    public DateTimeOffset? StartsAt { get; private set; }
    public DateTimeOffset? EndsAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private StoreBanner() { }

    public StoreBanner(string title, string? titleAr, string? subtitle, string? subtitleAr,
        string? imageUrl, string? mobileImageUrl, string? linkUrl, int sortOrder,
        bool isActive, DateTimeOffset? startsAt, DateTimeOffset? endsAt)
    {
        Update(title, titleAr, subtitle, subtitleAr, imageUrl, mobileImageUrl, linkUrl, sortOrder, isActive, startsAt, endsAt);
    }

    public void Update(string title, string? titleAr, string? subtitle, string? subtitleAr,
        string? imageUrl, string? mobileImageUrl, string? linkUrl, int sortOrder,
        bool isActive, DateTimeOffset? startsAt, DateTimeOffset? endsAt)
    {
        Title = title.Trim();
        TitleAr = string.IsNullOrWhiteSpace(titleAr) ? null : titleAr.Trim();
        Subtitle = string.IsNullOrWhiteSpace(subtitle) ? null : subtitle.Trim();
        SubtitleAr = string.IsNullOrWhiteSpace(subtitleAr) ? null : subtitleAr.Trim();
        ImageUrl = string.IsNullOrWhiteSpace(imageUrl) ? null : imageUrl.Trim();
        MobileImageUrl = string.IsNullOrWhiteSpace(mobileImageUrl) ? null : mobileImageUrl.Trim();
        LinkUrl = string.IsNullOrWhiteSpace(linkUrl) ? null : linkUrl.Trim();
        SortOrder = sortOrder;
        IsActive = isActive;
        StartsAt = startsAt;
        EndsAt = endsAt;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}
