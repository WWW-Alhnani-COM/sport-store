namespace SportStore.Domain.Customers;

public sealed class CustomerAddress
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid CustomerId { get; private set; }
    public string RecipientName { get; private set; } = string.Empty;
    public string Phone { get; private set; } = string.Empty;
    public string AddressLine1 { get; private set; } = string.Empty;
    public string? AddressLine2 { get; private set; }
    public string City { get; private set; } = string.Empty;
    public string? Region { get; private set; }
    public string? PostalCode { get; private set; }
    public string Country { get; private set; } = string.Empty;
    public bool IsDefault { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private CustomerAddress() { }

    public CustomerAddress(Guid customerId, string recipientName, string phone, string addressLine1,
        string? addressLine2, string city, string? region, string? postalCode, string country, bool isDefault)
    {
        CustomerId = customerId;
        Update(recipientName, phone, addressLine1, addressLine2, city, region, postalCode, country, isDefault);
    }

    public void Update(string recipientName, string phone, string addressLine1, string? addressLine2,
        string city, string? region, string? postalCode, string country, bool isDefault)
    {
        RecipientName = recipientName.Trim();
        Phone = phone.Trim();
        AddressLine1 = addressLine1.Trim();
        AddressLine2 = string.IsNullOrWhiteSpace(addressLine2) ? null : addressLine2.Trim();
        City = city.Trim();
        Region = string.IsNullOrWhiteSpace(region) ? null : region.Trim();
        PostalCode = string.IsNullOrWhiteSpace(postalCode) ? null : postalCode.Trim();
        Country = country.Trim();
        IsDefault = isDefault;
    }

    public void SetDefault(bool value) => IsDefault = value;
}
