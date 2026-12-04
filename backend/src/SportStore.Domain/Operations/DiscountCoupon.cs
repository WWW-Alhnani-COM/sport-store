namespace SportStore.Domain.Operations;

public sealed class DiscountCoupon
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Code { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public string? DescriptionAr { get; private set; }
    public string DiscountType { get; private set; } = "Percentage";
    public decimal DiscountValue { get; private set; }
    public decimal MinimumSubtotal { get; private set; }
    public decimal? MaximumDiscount { get; private set; }
    public DateTimeOffset? StartsAt { get; private set; }
    public DateTimeOffset? EndsAt { get; private set; }
    public int? MaxRedemptions { get; private set; }
    public int RedemptionCount { get; private set; }
    public bool IsActive { get; private set; }

    private DiscountCoupon() { }

    public DiscountCoupon(string code, string? description, string? descriptionAr, string discountType,
        decimal discountValue, decimal minimumSubtotal, decimal? maximumDiscount,
        DateTimeOffset? startsAt, DateTimeOffset? endsAt, int? maxRedemptions, bool isActive)
    {
        Code = code.Trim().ToUpperInvariant();
        Update(code, description, descriptionAr, discountType, discountValue, minimumSubtotal, maximumDiscount,
            startsAt, endsAt, maxRedemptions, isActive);
    }

    public void Update(string code, string? description, string? descriptionAr, string discountType,
        decimal discountValue, decimal minimumSubtotal, decimal? maximumDiscount,
        DateTimeOffset? startsAt, DateTimeOffset? endsAt, int? maxRedemptions, bool isActive)
    {
        Code = code.Trim().ToUpperInvariant();
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        DescriptionAr = string.IsNullOrWhiteSpace(descriptionAr) ? null : descriptionAr.Trim();
        DiscountType = discountType.Trim();
        DiscountValue = discountValue;
        MinimumSubtotal = minimumSubtotal;
        MaximumDiscount = maximumDiscount;
        StartsAt = startsAt;
        EndsAt = endsAt;
        MaxRedemptions = maxRedemptions;
        IsActive = isActive;
    }

    public bool IsAvailable(DateTimeOffset now, decimal subtotal) =>
        IsActive && subtotal >= MinimumSubtotal &&
        (!StartsAt.HasValue || StartsAt.Value <= now) &&
        (!EndsAt.HasValue || EndsAt.Value > now) &&
        (!MaxRedemptions.HasValue || RedemptionCount < MaxRedemptions.Value);

    public decimal CalculateDiscount(decimal subtotal)
    {
        var amount = DiscountType == "Percentage" ? subtotal * DiscountValue / 100m : DiscountValue;
        if (MaximumDiscount.HasValue) amount = Math.Min(amount, MaximumDiscount.Value);
        return Math.Round(Math.Min(amount, subtotal), 2, MidpointRounding.AwayFromZero);
    }

    public void Redeem()
    {
        if (MaxRedemptions.HasValue && RedemptionCount >= MaxRedemptions.Value)
            throw new InvalidOperationException("Coupon redemption limit has been reached.");
        RedemptionCount++;
    }
}
