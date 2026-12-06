using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SportStore.Infrastructure;
using SportStore.Api;
using SportStore.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddSportStoreInfrastructure(builder.Configuration);
builder.Services.AddHttpClient("ImageKit", client => client.Timeout = TimeSpan.FromMinutes(2));
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
builder.Services.AddCors(options => options.AddPolicy("Storefront", policy =>
{
    policy.WithOrigins(allowedOrigins is { Length: > 0 }
            ? allowedOrigins
            : new[] { "https://sport-store-web.onrender.com", "http://localhost:3000" })
        .AllowAnyHeader()
        .AllowAnyMethod();
}));

var app = builder.Build();
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("Storefront");
app.MapOpenApi();

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetService<SportStoreDbContext>();
    if (db is not null)
        await db.Database.MigrateAsync();
}

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "sport-store-api" }))
   .WithName("Health");

var v1 = app.MapGroup("/api/v1");

v1.MapPost("/admin/auth/login", (AdminLoginRequest request, IConfiguration config) =>
{
    var configuredEmail = config["Admin:Email"];
    var configuredPassword = config["Admin:Password"];
    var signingSecret = config["Admin:TokenSecret"];
    if (string.IsNullOrWhiteSpace(configuredEmail) || string.IsNullOrWhiteSpace(configuredPassword) ||
        string.IsNullOrWhiteSpace(signingSecret) || signingSecret.Length < 64)
        return Results.Problem("Admin email/password authentication is not configured.", statusCode: 503);

    var suppliedEmail = (request.Email ?? "").Trim();
    var suppliedPassword = request.Password ?? "";
    var emailMatches = string.Equals(suppliedEmail, configuredEmail.Trim(), StringComparison.OrdinalIgnoreCase);
    var expectedPassword = Encoding.UTF8.GetBytes(configuredPassword);
    var actualPassword = Encoding.UTF8.GetBytes(suppliedPassword);
    var passwordMatches = expectedPassword.Length == actualPassword.Length &&
        CryptographicOperations.FixedTimeEquals(expectedPassword, actualPassword);
    if (!emailMatches || !passwordMatches)
        return Results.Unauthorized();

    var expiresAt = DateTimeOffset.UtcNow.AddHours(8);
    return Results.Ok(new { token = CreateAdminToken(configuredEmail.Trim(), expiresAt, signingSecret), expiresAt });
}).WithName("AdminLogin");
v1.MapGet("/storefront/config", async (SportStoreDbContext db, CancellationToken ct) =>
{
    var settings = await db.StoreSettings.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, ct);
    return Results.Ok(new {
        market = "global",
        supportedCurrencies = new[] { "USD", "EUR", "GBP", "SAR", "AED" },
        defaultCurrency = settings?.DefaultCurrency ?? "USD",
        storeName = settings?.StoreName ?? "SPORT STORE",
        storeNameAr = settings?.StoreNameAr ?? "سبورت ستور",
        logoUrl = settings?.LogoUrl,
        heroImageUrl = settings?.HeroImageUrl,
        supportEmail = settings?.SupportEmail,
        supportPhone = settings?.SupportPhone,
        whatsAppNumber = settings?.WhatsAppNumber,
        defaultShippingFee = settings?.DefaultShippingFee ?? 0m,
        freeShippingThreshold = settings?.FreeShippingThreshold,
        shippingNotice = settings?.ShippingNotice,
        shippingNoticeAr = settings?.ShippingNoticeAr,
        paymentsEnabled = false
    });
}).WithName("GetStorefrontConfig");

v1.MapGet("/storefront/banners", async (SportStoreDbContext db, CancellationToken ct) =>
{
    var now = DateTimeOffset.UtcNow;
    return Results.Ok(await db.StoreBanners.AsNoTracking()
        .Where(x => x.IsActive && (x.StartsAt == null || x.StartsAt <= now) && (x.EndsAt == null || x.EndsAt > now))
        .OrderBy(x => x.SortOrder).ThenByDescending(x => x.UpdatedAt)
        .Select(x => new { x.Id, x.Title, x.TitleAr, x.Subtitle, x.SubtitleAr, x.ImageUrl, x.MobileImageUrl, x.LinkUrl, x.SortOrder })
        .ToListAsync(ct));
}).WithName("GetStorefrontBanners");

v1.MapGet("/content/{slug}", async (string slug, SportStoreDbContext db, CancellationToken ct) =>
{
    var page = await db.StoreContentPages.AsNoTracking()
        .Where(x => x.IsPublished && x.Slug == slug)
        .Select(x => new { x.Slug, x.Title, x.TitleAr, x.Body, x.BodyAr, x.UpdatedAt })
        .SingleOrDefaultAsync(ct);
    return page is null ? Results.NotFound() : Results.Ok(page);
}).WithName("GetStoreContentPage");

v1.MapPost("/coupons/validate", async (CouponValidationRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var code = (request.Code ?? "").Trim().ToUpperInvariant();
    if (code.Length is < 3 or > 40 || request.Subtotal < 0)
        return Results.BadRequest(new { message = "Enter a valid coupon code." });
    var coupon = await db.DiscountCoupons.AsNoTracking().SingleOrDefaultAsync(x => x.Code == code, ct);
    if (coupon is null || !coupon.IsAvailable(DateTimeOffset.UtcNow, request.Subtotal))
        return Results.BadRequest(new { message = "This coupon is invalid, expired or not applicable to this order." });
    return Results.Ok(new { code = coupon.Code, discountAmount = coupon.CalculateDiscount(request.Subtotal) });
}).WithName("ValidateCoupon");

v1.MapGet("/categories", async (SportStoreDbContext db, CancellationToken cancellationToken) =>
{
    var categories = await db.Categories.AsNoTracking()
        .Where(x => x.IsActive)
        .OrderBy(x => x.SortOrder).ThenBy(x => x.Name)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Slug, x.Description, x.DescriptionAr,
            x.ImageUrl, x.SortOrder
        })
        .ToListAsync(cancellationToken);
    return Results.Ok(categories);
}).WithName("GetCategories");

v1.MapGet("/categories/{slug}", async (string slug, SportStoreDbContext db, CancellationToken cancellationToken) =>
{
    var category = await db.Categories.AsNoTracking()
        .Where(x => x.IsActive && x.Slug == slug)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Slug, x.Description, x.DescriptionAr, x.ImageUrl
        })
        .SingleOrDefaultAsync(cancellationToken);
    return category is null ? Results.NotFound() : Results.Ok(category);
}).WithName("GetCategoryBySlug");

v1.MapGet("/products", async (
    string? category, string? search, decimal? minPrice, decimal? maxPrice,
    string? sort, int? page, int? pageSize, SportStoreDbContext db,
    CancellationToken cancellationToken) =>
{
    var currentPage = Math.Max(1, page ?? 1);
    var currentPageSize = Math.Clamp(pageSize ?? 12, 1, 48);
    var query = db.Products.AsNoTracking().Where(x => x.IsPublished);
    if (!string.IsNullOrWhiteSpace(category))
        query = query.Where(x => x.Category != null && x.Category.Slug == category);
    if (!string.IsNullOrWhiteSpace(search))
    {
        var term = search.Trim();
        query = query.Where(x => x.Name.Contains(term) ||
            (x.NameAr != null && x.NameAr.Contains(term)) || x.Sku.Contains(term) ||
            x.Description.Contains(term) || (x.DescriptionAr != null && x.DescriptionAr.Contains(term)));
    }
    if (minPrice.HasValue) query = query.Where(x => x.BasePrice >= minPrice.Value);
    if (maxPrice.HasValue) query = query.Where(x => x.BasePrice <= maxPrice.Value);
    query = (sort ?? "featured").ToLowerInvariant() switch
    {
        "price-asc" => query.OrderBy(x => x.BasePrice),
        "price-desc" => query.OrderByDescending(x => x.BasePrice),
        "newest" => query.OrderByDescending(x => x.CreatedAt),
        _ => query.OrderByDescending(x => x.IsFeatured).ThenByDescending(x => x.CreatedAt)
    };
    var total = await query.CountAsync(cancellationToken);
    var items = await query.Skip((currentPage - 1) * currentPageSize).Take(currentPageSize)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Brand, x.Slug, x.Sku, x.Description, x.DescriptionAr,
            x.ImageUrl, x.BasePrice, x.Currency, x.StockQuantity, x.IsFeatured,
            Images = db.ProductImages.Where(image => image.ProductId == x.Id).OrderBy(image => image.SortOrder).Select(image => image.Url).ToList(),
            Category = x.Category == null ? null : new { x.Category.Name, x.Category.NameAr, x.Category.Slug }
        }).ToListAsync(cancellationToken);
    return Results.Ok(new { items, page = currentPage, pageSize = currentPageSize, total,
        totalPages = (int)Math.Ceiling(total / (double)currentPageSize) });
}).WithName("GetProducts");

v1.MapGet("/products/{slug}", async (string slug, SportStoreDbContext db, CancellationToken cancellationToken) =>
{
    var product = await db.Products.AsNoTracking()
        .Where(x => x.IsPublished && x.Slug == slug)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Brand, x.Slug, x.Sku, x.Description, x.DescriptionAr,
            x.ImageUrl, x.BasePrice, x.Currency, x.StockQuantity, x.IsFeatured,
            Images = db.ProductImages.Where(image => image.ProductId == x.Id).OrderBy(image => image.SortOrder).Select(image => image.Url).ToList(),
            Variants = db.ProductVariants.Where(variant => variant.ProductId == x.Id && variant.IsActive).OrderBy(variant => variant.Name)
                .Select(variant => new { variant.Id, variant.Name, variant.NameAr, variant.Sku, variant.Price, variant.StockQuantity }).ToList(),
            Category = x.Category == null ? null : new { x.Category.Name, x.Category.NameAr, x.Category.Slug }
        }).SingleOrDefaultAsync(cancellationToken);
    return product is null ? Results.NotFound() : Results.Ok(product);
}).WithName("GetProductBySlug");

// Admin catalog endpoints are disabled until a strong API key is configured on the API host.
var admin = v1.MapGroup("/admin");
admin.AddEndpointFilter(async (context, next) =>
{
    var http = context.HttpContext;
    var secret = builder.Configuration["Admin:TokenSecret"];
    var authorization = http.Request.Headers.Authorization.ToString();
    var suppliedToken = authorization.StartsWith("Bearer ", StringComparison.Ordinal)
        ? authorization[7..].Trim()
        : http.Request.Headers["X-Admin-Key"].ToString();
    var actorEmail = ReadAdminToken(suppliedToken, secret);
    if (actorEmail is null)
        return Results.Unauthorized();

    var result = await next(context);
    if (!HttpMethods.IsGet(http.Request.Method) && !HttpMethods.IsHead(http.Request.Method))
    {
        try
        {
            var db = http.RequestServices.GetRequiredService<SportStoreDbContext>();
            var path = http.Request.Path.Value ?? "/api/v1/admin";
            var action = $"{http.Request.Method} {path}";
            if (action.Length > 80) action = action[..80];
            var userAgent = http.Request.Headers.UserAgent.ToString();
            db.AdminAuditLogs.Add(new SportStore.Domain.Operations.AdminAuditLog(
                actorEmail, action, http.Request.Method, path.Length > 500 ? path[..500] : path,
                result is IStatusCodeHttpResult statusResult && statusResult.StatusCode.HasValue
                    ? statusResult.StatusCode.Value : http.Response.StatusCode,
                http.Connection.RemoteIpAddress?.ToString(),
                userAgent.Length > 500 ? userAgent[..500] : userAgent));
            await db.SaveChangesAsync(http.RequestAborted);
        }
        catch (Exception exception)
        {
            app.Logger.LogError(exception, "Could not persist admin audit event for {Path}", http.Request.Path);
        }
    }
    return result;
});

admin.MapImageKitUploads();

admin.MapGet("/coupons", async (SportStoreDbContext db, CancellationToken ct) =>
    Results.Ok(await db.DiscountCoupons.AsNoTracking().OrderByDescending(x => x.Id)
        .Select(x => new { x.Id, x.Code, x.Description, x.DescriptionAr, x.DiscountType, x.DiscountValue,
            x.MinimumSubtotal, x.MaximumDiscount, x.StartsAt, x.EndsAt, x.MaxRedemptions, x.RedemptionCount, x.IsActive })
        .ToListAsync(ct)));

admin.MapPost("/coupons", async (CouponWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var validation = ValidateCoupon(request);
    if (validation is not null) return Results.ValidationProblem(validation);
    var code = request.Code.Trim().ToUpperInvariant();
    if (await db.DiscountCoupons.AnyAsync(x => x.Code == code, ct))
        return Results.Conflict(new { message = "Coupon code already exists." });
    var coupon = new SportStore.Domain.Operations.DiscountCoupon(code, request.Description, request.DescriptionAr,
        request.DiscountType, request.DiscountValue, request.MinimumSubtotal, request.MaximumDiscount,
        request.StartsAt, request.EndsAt, request.MaxRedemptions, request.IsActive);
    db.DiscountCoupons.Add(coupon);
    await db.SaveChangesAsync(ct);
    return Results.Created("/api/v1/admin/coupons/" + coupon.Id, new { coupon.Id, coupon.Code });
});

admin.MapPut("/coupons/{id:guid}", async (Guid id, CouponWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var validation = ValidateCoupon(request);
    if (validation is not null) return Results.ValidationProblem(validation);
    var coupon = await db.DiscountCoupons.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (coupon is null) return Results.NotFound();
    var code = request.Code.Trim().ToUpperInvariant();
    if (await db.DiscountCoupons.AnyAsync(x => x.Id != id && x.Code == code, ct))
        return Results.Conflict(new { message = "Coupon code already exists." });
    coupon.Update(code, request.Description, request.DescriptionAr, request.DiscountType, request.DiscountValue,
        request.MinimumSubtotal, request.MaximumDiscount, request.StartsAt, request.EndsAt,
        request.MaxRedemptions, request.IsActive);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapDelete("/coupons/{id:guid}", async (Guid id, SportStoreDbContext db, CancellationToken ct) =>
{
    var coupon = await db.DiscountCoupons.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (coupon is null) return Results.NotFound();
    db.DiscountCoupons.Remove(coupon);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapGet("/settings", async (SportStoreDbContext db, CancellationToken ct) =>
{
    var settings = await db.StoreSettings.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, ct);
    return settings is null ? Results.Problem("Store settings are not initialized.", statusCode: 503) : Results.Ok(new {
        settings.StoreName, settings.StoreNameAr, settings.LogoUrl, settings.HeroImageUrl, settings.SupportEmail, settings.SupportPhone,
        settings.WhatsAppNumber, settings.DefaultCurrency, settings.DefaultShippingFee, settings.FreeShippingThreshold,
        settings.ShippingNotice, settings.ShippingNoticeAr
    });
});

admin.MapPut("/settings", async (StoreSettingsWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.StoreName) || request.StoreName.Length > 200 ||
        request.StoreNameAr is { Length: > 200 } || request.LogoUrl is { Length: > 2048 } || request.HeroImageUrl is { Length: > 2048 } ||
        request.SupportEmail is { Length: > 254 } || request.SupportPhone is { Length: > 40 } ||
        request.WhatsAppNumber is { Length: > 40 } || string.IsNullOrWhiteSpace(request.DefaultCurrency) ||
        request.DefaultCurrency.Length != 3 || request.DefaultShippingFee < 0 ||
        request.FreeShippingThreshold is < 0 || request.ShippingNotice is { Length: > 1000 } ||
        request.ShippingNoticeAr is { Length: > 1000 })
        return Results.BadRequest(new { message = "One or more store settings are invalid." });
    var settings = await db.StoreSettings.SingleOrDefaultAsync(x => x.Id == 1, ct);
    if (settings is null) return Results.Problem("Store settings are not initialized.", statusCode: 503);
    settings.Update(request.StoreName, request.StoreNameAr, request.LogoUrl, request.SupportEmail,
        request.SupportPhone, request.WhatsAppNumber, request.DefaultCurrency, request.DefaultShippingFee,
        request.FreeShippingThreshold, request.ShippingNotice, request.ShippingNoticeAr, request.HeroImageUrl);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapGet("/content", async (SportStoreDbContext db, CancellationToken ct) =>
    Results.Ok(await db.StoreContentPages.AsNoTracking().OrderBy(x => x.Slug)
        .Select(x => new { x.Id, x.Slug, x.Title, x.TitleAr, x.Body, x.BodyAr, x.IsPublished, x.UpdatedAt }).ToListAsync(ct)));

admin.MapPost("/content", async (ContentPageWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Slug) || request.Slug.Length > 100 ||
        string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 200 ||
        string.IsNullOrWhiteSpace(request.Body) || request.Body.Length > 20000 ||
        request.BodyAr is { Length: > 20000 })
        return Results.BadRequest(new { message = "Enter a valid slug, title and page body." });
    var slug = request.Slug.Trim().ToLowerInvariant();
    if (await db.StoreContentPages.AnyAsync(x => x.Slug == slug, ct))
        return Results.Conflict(new { message = "A page with this slug already exists." });
    var page = new SportStore.Domain.Storefront.StoreContentPage(slug, request.Title, request.TitleAr, request.Body, request.BodyAr, request.IsPublished);
    db.StoreContentPages.Add(page);
    await db.SaveChangesAsync(ct);
    return Results.Created("/api/v1/content/" + page.Slug, new { page.Id, page.Slug });
});

admin.MapPut("/content/{id:guid}", async (Guid id, ContentPageWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Slug) || request.Slug.Length > 100 ||
        string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 200 ||
        string.IsNullOrWhiteSpace(request.Body) || request.Body.Length > 20000 ||
        request.BodyAr?.Length > 20000)
        return Results.BadRequest(new { message = "Enter a valid slug, title and page body." });
    var page = await db.StoreContentPages.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (page is null) return Results.NotFound();
    var slug = request.Slug.Trim().ToLowerInvariant();
    if (await db.StoreContentPages.AnyAsync(x => x.Id != id && x.Slug == slug, ct))
        return Results.Conflict(new { message = "A page with this slug already exists." });
    page.Update(slug, request.Title, request.TitleAr, request.Body, request.BodyAr, request.IsPublished);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapDelete("/content/{id:guid}", async (Guid id, SportStoreDbContext db, CancellationToken ct) =>
{
    var page = await db.StoreContentPages.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (page is null) return Results.NotFound();
    db.StoreContentPages.Remove(page);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapGet("/banners", async (SportStoreDbContext db, CancellationToken ct) =>
    Results.Ok(await db.StoreBanners.AsNoTracking().OrderBy(x => x.SortOrder)
        .Select(x => new { x.Id, x.Title, x.TitleAr, x.Subtitle, x.SubtitleAr, x.ImageUrl, x.MobileImageUrl, x.LinkUrl, x.SortOrder, x.IsActive, x.StartsAt, x.EndsAt }).ToListAsync(ct)));

admin.MapPost("/banners", async (BannerWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 200 ||
        request.ImageUrl is { Length: > 2048 } || request.MobileImageUrl is { Length: > 2048 } || request.LinkUrl is { Length: > 2048 } ||
        (request.StartsAt.HasValue && request.EndsAt.HasValue && request.EndsAt.Value <= request.StartsAt.Value))
        return Results.BadRequest(new { message = "Enter a valid banner title, URLs and schedule." });
    var banner = new SportStore.Domain.Storefront.StoreBanner(request.Title, request.TitleAr, request.Subtitle, request.SubtitleAr,
        request.ImageUrl, request.MobileImageUrl, request.LinkUrl, request.SortOrder, request.IsActive, request.StartsAt, request.EndsAt);
    db.StoreBanners.Add(banner);
    await db.SaveChangesAsync(ct);
    return Results.Created("/api/v1/admin/banners/" + banner.Id, new { banner.Id });
});

admin.MapPut("/banners/{id:guid}", async (Guid id, BannerWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 200 ||
        request.ImageUrl?.Length > 2048 || request.MobileImageUrl?.Length > 2048 || request.LinkUrl?.Length > 2048 ||
        (request.StartsAt.HasValue && request.EndsAt.HasValue && request.EndsAt <= request.StartsAt))
        return Results.BadRequest(new { message = "Enter a valid banner title, URLs and schedule." });
    var banner = await db.StoreBanners.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (banner is null) return Results.NotFound();
    banner.Update(request.Title, request.TitleAr, request.Subtitle, request.SubtitleAr, request.ImageUrl,
        request.MobileImageUrl, request.LinkUrl, request.SortOrder, request.IsActive, request.StartsAt, request.EndsAt);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapDelete("/banners/{id:guid}", async (Guid id, SportStoreDbContext db, CancellationToken ct) =>
{
    var banner = await db.StoreBanners.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (banner is null) return Results.NotFound();
    db.StoreBanners.Remove(banner);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapGet("/categories", async (SportStoreDbContext db, CancellationToken ct) =>
    Results.Ok(await db.Categories.AsNoTracking().OrderBy(x => x.SortOrder).ThenBy(x => x.Name)
        .Select(x => new { x.Id, x.Name, x.NameAr, x.Slug, x.IsActive }).ToListAsync(ct)));


admin.MapGet("/audit-logs", async (int? take, SportStoreDbContext db, CancellationToken ct) =>
{
    var limit = Math.Clamp(take ?? 100, 1, 500);
    return Results.Ok(await db.AdminAuditLogs.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(limit)
        .Select(x => new { x.Id, x.ActorEmail, x.Action, x.HttpMethod, x.Path, x.StatusCode,
            x.IpAddress, x.UserAgent, x.CreatedAt }).ToListAsync(ct));
});

admin.MapGet("/notifications", async (int? take, SportStoreDbContext db, CancellationToken ct) =>
{
    var limit = Math.Clamp(take ?? 100, 1, 500);
    return Results.Ok(await db.StoreNotifications.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(limit)
        .Select(x => new { x.Id, x.CustomerId, CustomerEmail = db.Customers.Where(c => c.Id == x.CustomerId).Select(c => c.Email).FirstOrDefault(),
            x.Title, x.TitleAr, x.Message, x.MessageAr, x.Type, x.IsRead, x.CreatedAt }).ToListAsync(ct));
});

admin.MapPost("/notifications/broadcast", async (AdminNotificationRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Trim().Length > 200 ||
        string.IsNullOrWhiteSpace(request.Message) || request.Message.Trim().Length > 2000 ||
        request.TitleAr?.Length > 200 || request.MessageAr?.Length > 2000 ||
        (request.Type is not null && request.Type.Length > 30))
        return Results.BadRequest(new { message = "A valid notification title, message and type are required." });
    var customers = await db.Customers.AsNoTracking().Select(x => x.Id).ToListAsync(ct);
    if (customers.Count == 0)
        return Results.Conflict(new { message = "There are no registered customers to notify." });
    foreach (var customerId in customers)
        db.StoreNotifications.Add(new SportStore.Domain.Operations.StoreNotification(
            customerId, request.Title.Trim(), request.TitleAr?.Trim(), request.Message.Trim(),
            request.MessageAr?.Trim(), string.IsNullOrWhiteSpace(request.Type) ? "Info" : request.Type.Trim()));
    await db.SaveChangesAsync(ct);
    return Results.Ok(new { sent = customers.Count });
});

admin.MapGet("/dashboard", async (SportStoreDbContext db, CancellationToken ct) =>
{
    var totalProducts = await db.Products.CountAsync(ct);
    var publishedProducts = await db.Products.CountAsync(x => x.IsPublished, ct);
    var totalOrders = await db.Orders.CountAsync(ct);
    var pendingOrders = await db.Orders.CountAsync(x => x.Status == "Pending", ct);
    var pendingPaymentOrders = await db.Orders.CountAsync(x => x.PaymentStatus == "PendingPayment" && x.Status != "Cancelled", ct);
    var totalCustomers = await db.Customers.CountAsync(ct);
    var revenue = await db.Orders.Where(x => x.PaymentStatus == "Paid" && x.Status != "Cancelled").SumAsync(x => (decimal?)x.Total, ct) ?? 0m;
    return Results.Ok(new { totalProducts, publishedProducts, totalOrders, pendingOrders, pendingPaymentOrders, totalCustomers, revenue });
});

admin.MapGet("/customers", async (int? take, SportStoreDbContext db, CancellationToken ct) =>
{
    var limit = Math.Clamp(take ?? 100, 1, 500);
    return Results.Ok(await db.Customers.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(limit)
        .Select(x => new { x.Id, x.FullName, x.Email, x.Phone, x.CreatedAt }).ToListAsync(ct));
});

admin.MapPost("/categories", async (CategoryWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Slug) || request.Name.Length > 120 || request.Slug.Length > 140)
        return Results.BadRequest(new { message = "A valid category name and slug are required." });
    var slug = request.Slug.Trim().ToLowerInvariant();
    if (await db.Categories.AnyAsync(x => x.Slug == slug, ct)) return Results.Conflict(new { message = "Category slug already exists." });
    var category = new SportStore.Domain.Catalog.Category(request.Name, slug, request.Description);
    category.Update(request.Name, request.NameAr, slug, request.Description, request.DescriptionAr, request.ImageUrl, request.SortOrder, request.IsActive);
    db.Categories.Add(category);
    await db.SaveChangesAsync(ct);
    return Results.Created($"/api/v1/categories/{category.Slug}", new { category.Id, category.Name, category.Slug });
});

admin.MapPut("/categories/{id:guid}", async (Guid id, CategoryWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length > 120 ||
        string.IsNullOrWhiteSpace(request.Slug) || request.Slug.Trim().Length > 140)
        return Results.BadRequest(new { message = "A valid category name and slug are required." });
    var category = await db.Categories.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (category is null) return Results.NotFound();
    var slug = request.Slug.Trim().ToLowerInvariant();
    if (await db.Categories.AnyAsync(x => x.Id != id && x.Slug == slug, ct))
        return Results.Conflict(new { message = "Category slug already exists." });
    category.Update(request.Name, request.NameAr, slug, request.Description, request.DescriptionAr,
        request.ImageUrl, request.SortOrder, request.IsActive);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapDelete("/categories/{id:guid}", async (Guid id, SportStoreDbContext db, CancellationToken ct) =>
{
    var category = await db.Categories.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (category is null) return Results.NotFound();
    if (await db.Products.AnyAsync(x => x.CategoryId == id, ct))
        return Results.Conflict(new { message = "This category contains products. Deactivate it instead of deleting it." });
    db.Categories.Remove(category);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});


admin.MapGet("/products", async (SportStoreDbContext db, CancellationToken ct) =>
    Results.Ok(await db.Products.AsNoTracking().OrderByDescending(x => x.CreatedAt)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Brand, x.Slug, x.Sku, x.Description, x.DescriptionAr,
            x.ImageUrl, x.BasePrice, x.Currency, x.StockQuantity, x.IsFeatured, x.IsPublished,
            x.CategoryId, CategoryName = x.Category == null ? null : x.Category.Name,
            GalleryImageUrls = db.ProductImages.Where(image => image.ProductId == x.Id).OrderBy(image => image.SortOrder).Select(image => image.Url).ToList(),
            Variants = db.ProductVariants.Where(variant => variant.ProductId == x.Id).OrderBy(variant => variant.Name)
                .Select(variant => new { variant.Name, variant.NameAr, variant.Sku, variant.Price, variant.StockQuantity, variant.IsActive }).ToList()
        }).ToListAsync(ct)));

admin.MapPost("/products", async (ProductWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var validation = ValidateProduct(request);
    if (validation is not null) return Results.ValidationProblem(validation);
    if (await db.Products.AnyAsync(x => x.Slug == request.Slug || x.Sku == request.Sku, ct))
        return Results.Conflict(new { message = "A product with this slug or SKU already exists." });
    var variantSkus = (request.Variants ?? new List<ProductVariantWriteRequest>()).Select(x => x.Sku.Trim().ToUpperInvariant()).ToList();
    if (variantSkus.Count > 0 && await db.ProductVariants.AnyAsync(x => variantSkus.Contains(x.Sku), ct))
        return Results.Conflict(new { message = "One or more variant SKUs already exist." });
    if (request.CategoryId.HasValue && !await db.Categories.AnyAsync(x => x.Id == request.CategoryId && x.IsActive, ct))
        return Results.BadRequest(new { message = "Selected category is not active." });
    var initialStock = request.Variants is { Count: > 0 } ? request.Variants.Sum(x => x.StockQuantity) : request.StockQuantity;
    var product = new SportStore.Domain.Catalog.Product(request.Name, request.Slug, request.Sku,
        request.Description, request.BasePrice, request.Currency, initialStock, request.CategoryId);
    product.Update(request.Name, request.NameAr, request.Slug, request.Sku, request.Description,
        request.DescriptionAr, request.ImageUrl, request.BasePrice, request.Currency,
        initialStock, request.IsFeatured, request.IsPublished, request.CategoryId);
    db.Products.Add(product);
    if (initialStock > 0)
        db.InventoryMovements.Add(new SportStore.Domain.Operations.InventoryMovement(product.Id, product.Name, product.Sku, initialStock, initialStock, "InitialStock", "Opening stock entered during product creation."));
    AddGalleryImages(db, product.Id, request.ImageUrl, request.GalleryImageUrls);
    AddProductVariants(db, product.Id, request.Variants);
    await db.SaveChangesAsync(ct);
    return Results.Created($"/api/v1/products/{product.Slug}", new { product.Id, product.Slug });
});

admin.MapPut("/products/{id:guid}", async (Guid id, ProductWriteRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var validation = ValidateProduct(request);
    if (validation is not null) return Results.ValidationProblem(validation);
    var product = await db.Products.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (product is null) return Results.NotFound();
    if (await db.Products.AnyAsync(x => x.Id != id && (x.Slug == request.Slug || x.Sku == request.Sku), ct))
        return Results.Conflict(new { message = "A product with this slug or SKU already exists." });
    var variantSkus = (request.Variants ?? new List<ProductVariantWriteRequest>()).Select(x => x.Sku.Trim().ToUpperInvariant()).ToList();
    if (variantSkus.Count > 0 && await db.ProductVariants.AnyAsync(x => x.ProductId != id && variantSkus.Contains(x.Sku), ct))
        return Results.Conflict(new { message = "One or more variant SKUs already exist." });
    if (request.CategoryId.HasValue && !await db.Categories.AnyAsync(x => x.Id == request.CategoryId && x.IsActive, ct))
        return Results.BadRequest(new { message = "Selected category is not active." });
    var effectiveStock = request.Variants is { Count: > 0 } ? request.Variants.Sum(x => x.StockQuantity) : request.StockQuantity;
    var stockDelta = effectiveStock - product.StockQuantity;
    product.Update(request.Name, request.NameAr, request.Slug, request.Sku, request.Description,
        request.DescriptionAr, request.ImageUrl, request.BasePrice, request.Currency,
        effectiveStock, request.IsFeatured, request.IsPublished, request.CategoryId);
    if (stockDelta != 0)
        db.InventoryMovements.Add(new SportStore.Domain.Operations.InventoryMovement(product.Id, product.Name, product.Sku, stockDelta, effectiveStock, "AdminEdit", "Stock changed from product editor."));
    var previousImages = await db.ProductImages.Where(x => x.ProductId == product.Id).ToListAsync(ct);
    db.ProductImages.RemoveRange(previousImages);
    AddGalleryImages(db, product.Id, request.ImageUrl, request.GalleryImageUrls);
    var previousVariants = await db.ProductVariants.Where(x => x.ProductId == product.Id).ToListAsync(ct);
    db.ProductVariants.RemoveRange(previousVariants);
    AddProductVariants(db, product.Id, request.Variants);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

admin.MapDelete("/products/{id:guid}", async (Guid id, SportStoreDbContext db, CancellationToken ct) =>
{
    var product = await db.Products.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (product is null) return Results.NotFound();
    if (await db.InventoryMovements.AnyAsync(x => x.ProductId == id, ct))
        return Results.Conflict(new { message = "This product has inventory history. Unpublish it instead of deleting it." });
    db.Products.Remove(product);
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});


admin.MapGet("/inventory/movements", async (int? take, SportStoreDbContext db, CancellationToken ct) =>
{
    var limit = Math.Clamp(take ?? 100, 1, 500);
    return Results.Ok(await db.InventoryMovements.AsNoTracking()
        .OrderByDescending(x => x.CreatedAt).Take(limit)
        .Select(x => new { x.Id, x.ProductId, ProductName = x.ProductName, x.Sku,
            x.QuantityChange, x.StockAfter, x.Reason, x.Note, x.CreatedAt })
        .ToListAsync(ct));
});

admin.MapPost("/inventory/adjustments", async (InventoryAdjustmentRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    if (request.QuantityChange == 0)
        return Results.BadRequest(new { message = "Quantity change cannot be zero." });
    if (string.IsNullOrWhiteSpace(request.Reason))
        return Results.BadRequest(new { message = "A reason is required." });
    var product = await db.Products.SingleOrDefaultAsync(x => x.Id == request.ProductId, ct);
    if (product is null) return Results.NotFound();
    var nextStock = product.StockQuantity + request.QuantityChange;
    if (nextStock < 0) return Results.BadRequest(new { message = "Adjustment would make stock negative." });
    product.AdjustStock(request.QuantityChange);
    db.InventoryMovements.Add(new SportStore.Domain.Operations.InventoryMovement(
        product.Id, product.Name, product.Sku, request.QuantityChange, nextStock,
        request.Reason.Trim(), request.Note));
    await db.SaveChangesAsync(ct);
    return Results.Ok(new { product.Id, product.StockQuantity });
});

admin.MapGet("/orders", async (string? status, SportStoreDbContext db, CancellationToken ct) =>
{
    var query = db.Orders.AsNoTracking().AsQueryable();
    if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status);
    return Results.Ok(await query.OrderByDescending(x => x.CreatedAt)
        .Select(x => new { x.Id, x.OrderNumber, x.CustomerName, x.CustomerEmail, x.CustomerPhone,
            x.Status, x.PaymentStatus, x.Currency, x.Subtotal, x.ShippingAmount, x.DiscountAmount, x.CouponCode, x.Total, x.CreatedAt,
            x.ShippingRecipientName, x.ShippingPhone, x.ShippingAddressLine1, x.ShippingAddressLine2,
            x.ShippingCity, x.ShippingRegion, x.ShippingPostalCode, x.ShippingCountry,
            Items = x.Items.Select(i => new { i.ProductName, i.VariantName, i.Sku, i.Quantity, i.UnitPrice, i.LineTotal }) })
        .ToListAsync(ct));
});

admin.MapPut("/orders/{id:guid}/status", async (Guid id, OrderStatusRequest request, SportStoreDbContext db, CancellationToken ct) =>
{
    var allowed = new[] { "Pending", "Processing", "Shipped", "Delivered", "Cancelled" };
    if (!allowed.Contains(request.Status, StringComparer.OrdinalIgnoreCase))
        return Results.BadRequest(new { message = "Unsupported order status." });
    var order = await db.Orders.SingleOrDefaultAsync(x => x.Id == id, ct);
    if (order is null) return Results.NotFound();
    if (order.Status == "Cancelled" && !request.Status.Equals("Cancelled", StringComparison.OrdinalIgnoreCase))
        return Results.Conflict(new { message = "A cancelled order cannot be reactivated. Create a new order instead." });
    if (request.Status.Equals("Cancelled", StringComparison.OrdinalIgnoreCase) && order.Status != "Cancelled")
    {
        foreach (var item in order.Items.Where(x => x.ProductId.HasValue))
        {
            var product = await db.Products.SingleOrDefaultAsync(x => x.Id == item.ProductId!.Value, ct);
            if (product is null) continue;
            product.AdjustStock(item.Quantity);
            if (item.VariantId is Guid variantId)
            {
                var variant = await db.ProductVariants.SingleOrDefaultAsync(x => x.Id == variantId && x.ProductId == product.Id, ct);
                variant?.AdjustStock(item.Quantity);
            }
            db.InventoryMovements.Add(new SportStore.Domain.Operations.InventoryMovement(
                product.Id, product.Name, product.Sku, item.Quantity, product.StockQuantity,
                "OrderCancelled", order.OrderNumber));
        }
    }
    order.UpdateStatus(request.Status);
    var customer = await db.Customers.SingleOrDefaultAsync(x => x.Email == order.CustomerEmail, ct);
    if (customer is not null)
    {
        db.StoreNotifications.Add(new SportStore.Domain.Operations.StoreNotification(
            customer.Id, "Order status updated", "تم تحديث حالة الطلب",
            $"Your order {order.OrderNumber} is now {order.Status}.",
            $"تم تحديث حالة طلبك رقم {order.OrderNumber} إلى {order.Status}.", "Order"));
    }
    await db.SaveChangesAsync(ct);
    return Results.NoContent();
});

app.MapCustomerCommerce();

app.Run();

static string CreateAdminToken(string email, DateTimeOffset expiresAt, string secret)
{
    var payload = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{email}|{expiresAt.ToUnixTimeSeconds()}"))
        .TrimEnd('=').Replace('+', '-').Replace('/', '_');
    var signature = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(payload));
    var encodedSignature = Convert.ToBase64String(signature).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    return $"{payload}.{encodedSignature}";
}

static string? ReadAdminToken(string token, string? secret)
{
    if (string.IsNullOrWhiteSpace(secret) || secret.Length < 64 || string.IsNullOrWhiteSpace(token))
        return null;
    try
    {
        var parts = token.Split('.');
        if (parts.Length != 2) return null;
        var expected = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(parts[0]));
        var signatureText = parts[1].Replace('-', '+').Replace('_', '/');
        var supplied = Convert.FromBase64String(signatureText + new string('=', (4 - signatureText.Length % 4) % 4));
        if (!CryptographicOperations.FixedTimeEquals(expected, supplied)) return null;
        var payloadText = parts[0].Replace('-', '+').Replace('_', '/');
        var payload = Encoding.UTF8.GetString(Convert.FromBase64String(payloadText + new string('=', (4 - payloadText.Length % 4) % 4)));
        var fields = payload.Split('|');
        if (fields.Length != 2 || string.IsNullOrWhiteSpace(fields[0]) ||
            !long.TryParse(fields[1], out var expiry) || expiry <= DateTimeOffset.UtcNow.ToUnixTimeSeconds())
            return null;
        return fields[0];
    }
    catch { return null; }
}

static Dictionary<string, string[]>? ValidateCoupon(CouponWriteRequest request)
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(request.Code) || request.Code.Trim().Length is < 3 or > 40 ||
        request.Code.Any(ch => !char.IsLetterOrDigit(ch) && ch != '-' && ch != '_'))
        errors["code"] = new[] { "Coupon code must be 3–40 letters, numbers, hyphens or underscores." };
    if (request.DiscountType is not ("Percentage" or "Fixed")) errors["discountType"] = new[] { "Discount type must be Percentage or Fixed." };
    if (request.DiscountValue <= 0 || (request.DiscountType == "Percentage" && request.DiscountValue > 100))
        errors["discountValue"] = new[] { "Enter a valid discount value." };
    if (request.MinimumSubtotal < 0 || request.MaximumDiscount is < 0)
        errors["minimumSubtotal"] = new[] { "Minimum subtotal and maximum discount cannot be negative." };
    if (request.MaxRedemptions is < 1) errors["maxRedemptions"] = new[] { "Maximum redemptions must be positive." };
    if (request.StartsAt.HasValue && request.EndsAt.HasValue && request.EndsAt.Value <= request.StartsAt.Value)
        errors["endsAt"] = new[] { "End date must be after start date." };
    return errors.Count == 0 ? null : errors;
}

static void AddProductVariants(SportStoreDbContext db, Guid productId, List<ProductVariantWriteRequest>? variants)
{
    if (variants is null) return;
    foreach (var variant in variants)
        db.ProductVariants.Add(new SportStore.Domain.Catalog.ProductVariant(productId, variant.Name, variant.NameAr,
            variant.Sku, variant.Price, variant.StockQuantity, variant.IsActive));
}

static void AddGalleryImages(SportStoreDbContext db, Guid productId, string? primaryImageUrl, List<string>? galleryImageUrls)
{
    var urls = (galleryImageUrls ?? new List<string>())
        .Where(url => !string.IsNullOrWhiteSpace(url))
        .Select(url => url.Trim())
        .Where(url => !string.Equals(url, primaryImageUrl?.Trim(), StringComparison.OrdinalIgnoreCase))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .Take(10)
        .ToList();
    for (var index = 0; index < urls.Count; index++)
        db.ProductImages.Add(new SportStore.Domain.Catalog.ProductImage(productId, urls[index], index, false));
}

static Dictionary<string, string[]>? ValidateProduct(ProductWriteRequest request)
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(request.Name)) errors["name"] = new[] { "English product name is required." };
    if (string.IsNullOrWhiteSpace(request.Slug) || request.Slug.Length > 240) errors["slug"] = new[] { "A valid slug (up to 240 characters) is required." };
    if (string.IsNullOrWhiteSpace(request.Sku) || request.Sku.Length > 80) errors["sku"] = new[] { "A valid SKU (up to 80 characters) is required." };
    if (string.IsNullOrWhiteSpace(request.Description)) errors["description"] = new[] { "English description is required." };
    if (request.BasePrice < 0) errors["basePrice"] = new[] { "Price cannot be negative." };
    if (request.StockQuantity < 0) errors["stockQuantity"] = new[] { "Stock cannot be negative." };
    if (string.IsNullOrWhiteSpace(request.Currency) || request.Currency.Length != 3) errors["currency"] = new[] { "Currency must be a 3-letter ISO code." };
    if (request.GalleryImageUrls is { Count: > 10 }) errors["galleryImageUrls"] = new[] { "A product can have at most 10 additional images." };
    if (request.Variants is { Count: > 30 }) errors["variants"] = new[] { "A product can have at most 30 variants." };
    if (request.Variants is not null && request.Variants.Any(v => string.IsNullOrWhiteSpace(v.Name) || v.Name.Length > 180 || string.IsNullOrWhiteSpace(v.Sku) || v.Sku.Length > 80 || v.Price < 0 || v.StockQuantity < 0))
        errors["variants"] = new[] { "Each variant requires a name, SKU, non-negative price and stock." };
    if (request.Variants is not null && request.Variants.Select(v => v.Sku.Trim().ToUpperInvariant()).Distinct().Count() != request.Variants.Count)
        errors["variants"] = new[] { "Variant SKUs must be unique within the product." };
    if (request.GalleryImageUrls is not null && request.GalleryImageUrls.Any(url => string.IsNullOrWhiteSpace(url) || url.Length > 2048 || !Uri.TryCreate(url, UriKind.Absolute, out var parsed) || (parsed.Scheme != Uri.UriSchemeHttps && parsed.Scheme != Uri.UriSchemeHttp)))
        errors["galleryImageUrls"] = new[] { "Gallery images must be valid HTTP or HTTPS URLs." };
    return errors.Count == 0 ? null : errors;
}

public sealed record AdminLoginRequest(string Email, string Password);
public sealed record AdminNotificationRequest(string Title, string? TitleAr, string Message, string? MessageAr, string? Type = "Info");

public sealed record ProductWriteRequest(
    string Name, string? NameAr, string Slug, string Sku, string Description, string? DescriptionAr,
    string? ImageUrl, decimal BasePrice, string Currency, int StockQuantity,
    bool IsFeatured, bool IsPublished, Guid? CategoryId, List<string>? GalleryImageUrls = null, List<ProductVariantWriteRequest>? Variants = null);
public sealed record ProductVariantWriteRequest(string Name, string? NameAr, string Sku, decimal Price, int StockQuantity, bool IsActive = true);

public sealed record InventoryAdjustmentRequest(Guid ProductId, int QuantityChange, string Reason, string? Note);
public sealed record OrderStatusRequest(string Status);
public sealed record CategoryWriteRequest(string Name, string Slug, string? Description, string? NameAr = null, string? DescriptionAr = null, string? ImageUrl = null, int SortOrder = 0, bool IsActive = true);
public sealed record ContentPageWriteRequest(string Slug, string Title, string? TitleAr, string Body, string? BodyAr, bool IsPublished);
public sealed record BannerWriteRequest(string Title, string? TitleAr, string? Subtitle, string? SubtitleAr, string? ImageUrl, string? MobileImageUrl, string? LinkUrl, int SortOrder, bool IsActive, DateTimeOffset? StartsAt, DateTimeOffset? EndsAt);
public sealed record StoreSettingsWriteRequest(string StoreName, string? StoreNameAr, string? LogoUrl, string? SupportEmail, string? SupportPhone, string? WhatsAppNumber, string DefaultCurrency, decimal DefaultShippingFee, decimal? FreeShippingThreshold, string? ShippingNotice, string? ShippingNoticeAr, string? HeroImageUrl = null);
public sealed record CouponValidationRequest(string Code, decimal Subtotal);
public sealed record CouponWriteRequest(string Code, string? Description, string? DescriptionAr, string DiscountType, decimal DiscountValue, decimal MinimumSubtotal, decimal? MaximumDiscount, DateTimeOffset? StartsAt, DateTimeOffset? EndsAt, int? MaxRedemptions, bool IsActive);
