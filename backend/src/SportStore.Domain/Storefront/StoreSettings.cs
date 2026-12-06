namespace SportStore.Domain.Storefront;

public sealed class StoreSettings
{
    public int Id { get; private set; } = 1;
    public string StoreName { get; private set; } = "SPORT STORE";
    public string? StoreNameAr { get; private set; }
    public string? LogoUrl { get; private set; }
    public string? HeroImageUrl { get; private set; }
    public string? SupportEmail { get; private set; }
    public string? SupportPhone { get; private set; }
    public string? WhatsAppNumber { get; private set; }
    public string DefaultCurrency { get; private set; } = "USD";
    public decimal DefaultShippingFee { get; private set; }
    public decimal? FreeShippingThreshold { get; private set; }
    public string? ShippingNotice { get; private set; }
    public string? ShippingNoticeAr { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private StoreSettings() { }

    public void Update(string storeName, string? storeNameAr, string? logoUrl, string? supportEmail,
        string? supportPhone, string? whatsAppNumber, string defaultCurrency, decimal defaultShippingFee,
        decimal? freeShippingThreshold, string? shippingNotice, string? shippingNoticeAr, string? heroImageUrl = null)
    {
        StoreName = storeName.Trim();
        StoreNameAr = string.IsNullOrWhiteSpace(storeNameAr) ? null : storeNameAr.Trim();
        LogoUrl = string.IsNullOrWhiteSpace(logoUrl) ? null : logoUrl.Trim();
        SupportEmail = string.IsNullOrWhiteSpace(supportEmail) ? null : supportEmail.Trim();
        SupportPhone = string.IsNullOrWhiteSpace(supportPhone) ? null : supportPhone.Trim();
        WhatsAppNumber = string.IsNullOrWhiteSpace(whatsAppNumber) ? null : whatsAppNumber.Trim();
        DefaultCurrency = defaultCurrency.Trim().ToUpperInvariant();
        DefaultShippingFee = defaultShippingFee;
        FreeShippingThreshold = freeShippingThreshold;
        ShippingNotice = string.IsNullOrWhiteSpace(shippingNotice) ? null : shippingNotice.Trim();
        ShippingNoticeAr = string.IsNullOrWhiteSpace(shippingNoticeAr) ? null : shippingNoticeAr.Trim();
        HeroImageUrl = string.IsNullOrWhiteSpace(heroImageUrl) ? null : heroImageUrl.Trim();
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}
