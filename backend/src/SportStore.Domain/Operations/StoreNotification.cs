namespace SportStore.Domain.Operations;

public sealed class StoreNotification
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid? CustomerId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string? TitleAr { get; private set; }
    public string Message { get; private set; } = string.Empty;
    public string? MessageAr { get; private set; }
    public string Type { get; private set; } = "Info";
    public bool IsRead { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private StoreNotification() { }

    public StoreNotification(Guid? customerId, string title, string? titleAr, string message,
        string? messageAr, string type = "Info")
    {
        CustomerId = customerId;
        Title = title;
        TitleAr = titleAr;
        Message = message;
        MessageAr = messageAr;
        Type = type;
    }

    public void MarkRead() => IsRead = true;
}
