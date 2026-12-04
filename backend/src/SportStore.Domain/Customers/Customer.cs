namespace SportStore.Domain.Customers;

public sealed class Customer
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string FullName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string NormalizedEmail { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    private Customer() { }
    public Customer(string fullName, string email, string passwordHash, string? phone)
    {
        FullName = fullName.Trim();
        Email = email.Trim();
        NormalizedEmail = email.Trim().ToUpperInvariant();
        PasswordHash = passwordHash;
        Phone = string.IsNullOrWhiteSpace(phone) ? null : phone.Trim();
    }
    public void UpdateProfile(string fullName, string? phone)
    {
        FullName = fullName.Trim();
        Phone = string.IsNullOrWhiteSpace(phone) ? null : phone.Trim();
    }
    public void ChangePassword(string passwordHash) => PasswordHash = passwordHash;
}