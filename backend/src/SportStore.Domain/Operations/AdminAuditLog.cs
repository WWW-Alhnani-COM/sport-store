namespace SportStore.Domain.Operations;

public sealed class AdminAuditLog
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string ActorEmail { get; private set; } = string.Empty;
    public string Action { get; private set; } = string.Empty;
    public string HttpMethod { get; private set; } = string.Empty;
    public string Path { get; private set; } = string.Empty;
    public int StatusCode { get; private set; }
    public string? IpAddress { get; private set; }
    public string? UserAgent { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private AdminAuditLog() { }

    public AdminAuditLog(string actorEmail, string action, string httpMethod, string path,
        int statusCode, string? ipAddress, string? userAgent)
    {
        ActorEmail = actorEmail;
        Action = action;
        HttpMethod = httpMethod;
        Path = path;
        StatusCode = statusCode;
        IpAddress = ipAddress;
        UserAgent = userAgent;
    }
}
