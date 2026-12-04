using Microsoft.EntityFrameworkCore;
using SportStore.Infrastructure;
using SportStore.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddSportStoreInfrastructure(builder.Configuration);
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
v1.MapGet("/storefront/config", () => Results.Ok(new {
    market = "global",
    supportedCurrencies = new[] { "USD", "EUR", "GBP", "SAR", "AED" },
    defaultCurrency = "USD",
    paymentsEnabled = false
})).WithName("GetStorefrontConfig");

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
    string? category,
    string? search,
    decimal? minPrice,
    decimal? maxPrice,
    string? sort,
    int? page,
    int? pageSize,
    SportStoreDbContext db,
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
            (x.NameAr != null && x.NameAr.Contains(term)) ||
            x.Sku.Contains(term) ||
            x.Description.Contains(term) ||
            (x.DescriptionAr != null && x.DescriptionAr.Contains(term)));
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
            x.Id, x.Name, x.NameAr, x.Slug, x.Sku, x.Description, x.DescriptionAr,
            x.ImageUrl, x.BasePrice, x.Currency, x.StockQuantity, x.IsFeatured,
            Category = x.Category == null ? null : new { x.Category.Name, x.Category.NameAr, x.Category.Slug }
        })
        .ToListAsync(cancellationToken);

    return Results.Ok(new { items, page = currentPage, pageSize = currentPageSize, total, totalPages = (int)Math.Ceiling(total / (double)currentPageSize) });
}).WithName("GetProducts");

v1.MapGet("/products/{slug}", async (string slug, SportStoreDbContext db, CancellationToken cancellationToken) =>
{
    var product = await db.Products.AsNoTracking()
        .Where(x => x.IsPublished && x.Slug == slug)
        .Select(x => new {
            x.Id, x.Name, x.NameAr, x.Slug, x.Sku, x.Description, x.DescriptionAr,
            x.ImageUrl, x.BasePrice, x.Currency, x.StockQuantity, x.IsFeatured,
            Category = x.Category == null ? null : new { x.Category.Name, x.Category.NameAr, x.Category.Slug }
        })
        .SingleOrDefaultAsync(cancellationToken);
    return product is null ? Results.NotFound() : Results.Ok(product);
}).WithName("GetProductBySlug");

app.Run();
