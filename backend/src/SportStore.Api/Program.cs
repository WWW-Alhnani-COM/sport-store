using SportStore.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddSportStoreInfrastructure(builder.Configuration);

var app = builder.Build();
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.MapOpenApi();

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "sport-store-api" }))
   .WithName("Health");

var v1 = app.MapGroup("/api/v1");
v1.MapGet("/storefront/config", () => Results.Ok(new {
    market = "global",
    supportedCurrencies = new[] { "USD", "EUR", "GBP", "SAR", "AED" },
    defaultCurrency = "USD",
    paymentsEnabled = false
})).WithName("GetStorefrontConfig");

app.Run();
