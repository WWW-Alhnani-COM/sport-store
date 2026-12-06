using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SportStore.Domain.Customers;
using SportStore.Domain.Operations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Api;

public static class CustomerCommerceEndpoints
{
    public static IEndpointRouteBuilder MapCustomerCommerce(this IEndpointRouteBuilder endpoints)
    {
        var account = endpoints.MapGroup("/api/v1/account");
        account.MapPost("/register", async Task<IResult> (RegisterRequest request, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            if (!AuthConfigured(config)) return Results.Problem("Customer authentication is not configured.", statusCode: 503);
            if (string.IsNullOrWhiteSpace(request.FullName) || request.FullName.Trim().Length > 180 ||
                !System.Text.RegularExpressions.Regex.IsMatch(request.Email ?? "", @"^[^\s@]+@[^\s@]+\.[^\s@]+$") ||
                string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 10 || request.Password.Length > 128)
                return Results.BadRequest(new { message = "Enter a valid name and email; password must be 10–128 characters." });
            var email = request.Email.Trim();
            var normalized = email.ToUpperInvariant();
            if (await db.Customers.AnyAsync(x => x.NormalizedEmail == normalized, ct))
                return Results.Conflict(new { message = "An account with this email already exists." });
            var customer = new Customer(request.FullName, email, Passwords.Hash(request.Password), request.Phone);
            db.Customers.Add(customer);
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { token = Tokens.Create(customer.Id, config), customer = new { customer.Id, customer.FullName, customer.Email, customer.Phone } });
        });

        account.MapPost("/login", async Task<IResult> (LoginRequest request, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            if (!AuthConfigured(config)) return Results.Problem("Customer authentication is not configured.", statusCode: 503);
            var normalized = (request.Email ?? "").Trim().ToUpperInvariant();
            var customer = await db.Customers.SingleOrDefaultAsync(x => x.NormalizedEmail == normalized, ct);
            if (customer is null || !Passwords.Verify(request.Password ?? "", customer.PasswordHash))
                return Results.Unauthorized();
            return Results.Ok(new { token = Tokens.Create(customer.Id, config), customer = new { customer.Id, customer.FullName, customer.Email, customer.Phone } });
        });

        account.MapGet("/me", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var customer = await db.Customers.AsNoTracking().Where(x => x.Id == id)
                .Select(x => new { x.Id, x.FullName, x.Email, x.Phone, x.CreatedAt }).SingleOrDefaultAsync(ct);
            return customer is null ? Results.Unauthorized() : Results.Ok(customer);
        });

        account.MapPut("/me", async Task<IResult> (ProfileRequest request, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            if (string.IsNullOrWhiteSpace(request.FullName) || request.FullName.Trim().Length > 180)
                return Results.BadRequest(new { message = "A valid full name is required." });
            var customer = await db.Customers.SingleOrDefaultAsync(x => x.Id == id, ct);
            if (customer is null) return Results.Unauthorized();
            customer.UpdateProfile(request.FullName, request.Phone);
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone });
        });

        account.MapGet("/orders", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var customer = await db.Customers.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct);
            if (customer is null) return Results.Unauthorized();
            var orders = await db.Orders.AsNoTracking().Where(x => x.CustomerEmail == customer.Email)
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new { x.Id, x.OrderNumber, x.Status, x.PaymentStatus, x.Currency, x.Subtotal, x.ShippingAmount, x.DiscountAmount, x.CouponCode, x.Total, x.CreatedAt,
                    ShippingRecipientName = x.ShippingRecipientName, ShippingPhone = x.ShippingPhone, ShippingAddressLine1 = x.ShippingAddressLine1, ShippingAddressLine2 = x.ShippingAddressLine2, ShippingCity = x.ShippingCity, ShippingRegion = x.ShippingRegion, ShippingPostalCode = x.ShippingPostalCode, ShippingCountry = x.ShippingCountry, Items = x.Items.Select(i => new { i.ProductName, i.VariantName, i.Sku, i.Quantity, i.UnitPrice, i.LineTotal }) }).ToListAsync(ct);
            return Results.Ok(orders);
        });

        account.MapGet("/addresses", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            return Results.Ok(await db.CustomerAddresses.AsNoTracking().Where(x => x.CustomerId == id)
                .OrderByDescending(x => x.IsDefault).ThenByDescending(x => x.CreatedAt)
                .Select(x => new { x.Id, x.RecipientName, x.Phone, x.AddressLine1, x.AddressLine2, x.City, x.Region, x.PostalCode, x.Country, x.IsDefault })
                .ToListAsync(ct));
        });

        account.MapPost("/addresses", async Task<IResult> (AddressRequest request, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var validation = ValidateAddress(request);
            if (validation is not null) return Results.BadRequest(new { message = validation });
            var existing = await db.CustomerAddresses.Where(x => x.CustomerId == id).ToListAsync(ct);
            var makeDefault = request.IsDefault || existing.Count == 0;
            if (makeDefault) foreach (var row in existing) row.SetDefault(false);
            var address = new CustomerAddress(id.Value, request.RecipientName, request.Phone, request.AddressLine1,
                request.AddressLine2, request.City, request.Region, request.PostalCode, request.Country, makeDefault);
            db.CustomerAddresses.Add(address);
            await db.SaveChangesAsync(ct);
            return Results.Created("/api/v1/account/addresses", new { address.Id, address.IsDefault });
        });

        account.MapPut("/addresses/{addressId:guid}", async Task<IResult> (Guid addressId, AddressRequest request, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var validation = ValidateAddress(request);
            if (validation is not null) return Results.BadRequest(new { message = validation });
            var address = await db.CustomerAddresses.SingleOrDefaultAsync(x => x.Id == addressId && x.CustomerId == id, ct);
            if (address is null) return Results.NotFound();
            if (request.IsDefault)
            {
                var others = await db.CustomerAddresses.Where(x => x.CustomerId == id && x.Id != addressId).ToListAsync(ct);
                foreach (var row in others) row.SetDefault(false);
            }
            address.Update(request.RecipientName, request.Phone, request.AddressLine1, request.AddressLine2,
                request.City, request.Region, request.PostalCode, request.Country, request.IsDefault || address.IsDefault);
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        account.MapDelete("/addresses/{addressId:guid}", async Task<IResult> (Guid addressId, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var address = await db.CustomerAddresses.SingleOrDefaultAsync(x => x.Id == addressId && x.CustomerId == id, ct);
            if (address is null) return Results.NoContent();
            var wasDefault = address.IsDefault;
            db.CustomerAddresses.Remove(address);
            if (wasDefault)
            {
                var replacement = await db.CustomerAddresses.Where(x => x.CustomerId == id && x.Id != addressId)
                    .OrderByDescending(x => x.CreatedAt).FirstOrDefaultAsync(ct);
                replacement?.SetDefault(true);
            }
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        account.MapGet("/cart", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();

            var rows = await db.CustomerCartItems.AsNoTracking().Where(x => x.CustomerId == id)
                .OrderBy(x => x.CreatedAt).ToListAsync(ct);
            var productIds = rows.Select(x => x.ProductId).Distinct().ToList();
            var products = await db.Products.AsNoTracking()
                .Where(x => productIds.Contains(x.Id) && x.IsPublished)
                .ToDictionaryAsync(x => x.Id, ct);
            var variantIds = rows.Where(x => x.VariantId.HasValue).Select(x => x.VariantId!.Value).Distinct().ToList();
            var variants = await db.ProductVariants.AsNoTracking()
                .Where(x => variantIds.Contains(x.Id) && x.IsActive)
                .ToDictionaryAsync(x => x.Id, ct);

            var result = rows.Where(x => products.ContainsKey(x.ProductId))
                .Where(x => !x.VariantId.HasValue || variants.ContainsKey(x.VariantId.Value))
                .Select(x =>
                {
                    var product = products[x.ProductId];
                    var variant = x.VariantId.HasValue ? variants[x.VariantId.Value] : null;
                    return new
                    {
                        productId = x.ProductId,
                        variantId = x.VariantId,
                        variantName = variant?.Name,
                        variantNameAr = variant?.NameAr,
                        slug = product.Slug,
                        name = product.Name,
                        nameAr = product.NameAr,
                        imageUrl = product.ImageUrl,
                        sku = variant?.Sku ?? product.Sku,
                        price = variant?.Price ?? product.BasePrice,
                        currency = product.Currency,
                        quantity = x.Quantity
                    };
                }).ToList();
            return Results.Ok(result);
        });

        account.MapPut("/cart", async Task<IResult> (CartSyncRequest request, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            if (request.Items is null || request.Items.Count > 50)
                return Results.BadRequest(new { message = "The cart can contain up to 50 product lines." });
            if (request.Items.Any(x => x.ProductId == Guid.Empty || x.Quantity is < 1 or > 99))
                return Results.BadRequest(new { message = "Each cart line must include a product and a quantity between 1 and 99." });

            var requested = request.Items.GroupBy(x => new { x.ProductId, x.VariantId })
                .Select(g => new { g.Key.ProductId, g.Key.VariantId, Quantity = g.Sum(x => x.Quantity) }).ToList();
            if (requested.Any(x => x.Quantity is < 1 or > 99))
                return Results.BadRequest(new { message = "Each product quantity must be between 1 and 99." });

            var productIds = requested.Select(x => x.ProductId).Distinct().ToList();
            var products = await db.Products.Where(x => productIds.Contains(x.Id) && x.IsPublished).ToListAsync(ct);
            if (products.Count != productIds.Count)
                return Results.Conflict(new { message = "One or more cart products are unavailable." });
            var variants = await db.ProductVariants.Where(x => productIds.Contains(x.ProductId)).ToListAsync(ct);

            foreach (var product in products)
            {
                var lines = requested.Where(x => x.ProductId == product.Id).ToList();
                var variantsForProduct = variants.Where(x => x.ProductId == product.Id).ToList();
                if (variantsForProduct.Count > 0 && lines.Any(x => x.VariantId is null))
                    return Results.BadRequest(new { message = $"Select a variant for {product.Name}." });
                if (variantsForProduct.Count == 0 && lines.Any(x => x.VariantId is not null))
                    return Results.Conflict(new { message = $"A selected variant is unavailable for {product.Name}." });
                if (lines.Sum(x => x.Quantity) > product.StockQuantity)
                    return Results.Conflict(new { message = $"Insufficient stock for {product.Name}." });
                foreach (var line in lines.Where(x => x.VariantId.HasValue))
                {
                    var variant = variantsForProduct.SingleOrDefault(x => x.Id == line.VariantId && x.IsActive);
                    if (variant is null)
                        return Results.Conflict(new { message = "One or more selected variants are unavailable." });
                    if (variant.StockQuantity < line.Quantity)
                        return Results.Conflict(new { message = $"Insufficient stock for {variant.Name}." });
                }
            }

            var existing = await db.CustomerCartItems.Where(x => x.CustomerId == id).ToListAsync(ct);
            db.CustomerCartItems.RemoveRange(existing);
            foreach (var line in requested)
                db.CustomerCartItems.Add(new CustomerCartItem(id.Value, line.ProductId, line.VariantId, line.Quantity));
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        account.MapGet("/favorites", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var favorites = await db.CustomerFavorites.Where(x => x.CustomerId == id)
                .Join(db.Products.Where(x => x.IsPublished), favorite => favorite.ProductId, product => product.Id,
                    (favorite, product) => new { favorite.CreatedAt, Product = product })
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new { id = x.Product.Id, x.Product.Slug, x.Product.Name, x.Product.NameAr,
                    x.Product.ImageUrl, price = x.Product.BasePrice, x.Product.Currency })
                .ToListAsync(ct);
            return Results.Ok(favorites);
        });

        account.MapPost("/favorites/{productId:guid}", async Task<IResult> (Guid productId, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            if (!await db.Products.AnyAsync(x => x.Id == productId && x.IsPublished, ct))
                return Results.NotFound(new { message = "Product not found." });
            if (!await db.CustomerFavorites.AnyAsync(x => x.CustomerId == id && x.ProductId == productId, ct))
            {
                db.CustomerFavorites.Add(new CustomerFavorite(id.Value, productId));
                await db.SaveChangesAsync(ct);
            }
            return Results.NoContent();
        });

        account.MapDelete("/favorites/{productId:guid}", async Task<IResult> (Guid productId, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var favorite = await db.CustomerFavorites.SingleOrDefaultAsync(x => x.CustomerId == id && x.ProductId == productId, ct);
            if (favorite is not null)
            {
                db.CustomerFavorites.Remove(favorite);
                await db.SaveChangesAsync(ct);
            }
            return Results.NoContent();
        });

        endpoints.MapPost("/api/v1/checkout", async Task<IResult> (CheckoutRequest request, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            if (request.Items is null || request.Items.Count is < 1 or > 50)
                return Results.BadRequest(new { message = "The cart must contain between 1 and 50 product lines." });
            var customer = await db.Customers.SingleOrDefaultAsync(x => x.Id == id, ct);
            if (customer is null) return Results.Unauthorized();
            if (request.AddressId is null) return Results.BadRequest(new { message = "Select a shipping address before placing the order." });
            var address = await db.CustomerAddresses.SingleOrDefaultAsync(x => x.Id == request.AddressId && x.CustomerId == id, ct);
            if (address is null) return Results.BadRequest(new { message = "The selected shipping address is not valid." });
            var requested = request.Items.GroupBy(x => new { x.ProductId, x.VariantId })
                .Select(g => new { g.Key.ProductId, g.Key.VariantId, Quantity = g.Sum(x => x.Quantity) }).ToList();
            if (requested.Any(x => x.Quantity is < 1 or > 99)) return Results.BadRequest(new { message = "Invalid product quantity." });
            var ids = requested.Select(x => x.ProductId).Distinct().ToList();
            var products = await db.Products.Where(x => ids.Contains(x.Id) && x.IsPublished).ToListAsync(ct);
            if (products.Count != ids.Count) return Results.Conflict(new { message = "One or more products are unavailable." });
            var variants = await db.ProductVariants.Where(x => ids.Contains(x.ProductId)).ToListAsync(ct);
            foreach (var product in products)
            {
                var productLines = requested.Where(x => x.ProductId == product.Id).ToList();
                var productQuantity = productLines.Sum(x => x.Quantity);
                if (product.StockQuantity < productQuantity) return Results.Conflict(new { message = $"Insufficient stock for {product.Name}." });
                var productVariants = variants.Where(x => x.ProductId == product.Id).ToList();
                if (productVariants.Count > 0 && productLines.Any(x => x.VariantId is null))
                    return Results.BadRequest(new { message = $"Select a variant for {product.Name}." });
                if (productVariants.Count == 0 && productLines.Any(x => x.VariantId is not null))
                    return Results.BadRequest(new { message = $"The selected variant is not available for {product.Name}." });
                foreach (var line in productLines.Where(x => x.VariantId.HasValue))
                {
                    var variant = productVariants.SingleOrDefault(x => x.Id == line.VariantId);
                    if (variant is null || !variant.IsActive) return Results.Conflict(new { message = "One or more selected variants are unavailable." });
                    if (variant.StockQuantity < line.Quantity) return Results.Conflict(new { message = $"Insufficient stock for {variant.Name}." });
                }
            }
            var currencies = products.Select(x => x.Currency).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
            if (currencies.Count != 1) return Results.BadRequest(new { message = "Products in one order must use the same currency." });
            var lines = new List<OrderItem>();
            foreach (var item in requested)
            {
                var product = products.Single(x => x.Id == item.ProductId);
                if (item.VariantId is Guid variantId)
                {
                    var variant = variants.Single(x => x.Id == variantId && x.ProductId == product.Id);
                    lines.Add(new OrderItem(product.Id, product.Name + " / " + variant.Name, variant.Sku,
                        item.Quantity, variant.Price, variant.Id, variant.Name));
                }
                else
                {
                    lines.Add(new OrderItem(product.Id, product.Name, product.Sku, item.Quantity, product.BasePrice));
                }
            }
            var subtotal = lines.Sum(x => x.LineTotal);
            SportStore.Domain.Operations.DiscountCoupon? coupon = null;
            var discountAmount = 0m;
            if (!string.IsNullOrWhiteSpace(request.CouponCode))
            {
                var code = request.CouponCode.Trim().ToUpperInvariant();
                coupon = await db.DiscountCoupons.SingleOrDefaultAsync(x => x.Code == code, ct);
                if (coupon is null || !coupon.IsAvailable(DateTimeOffset.UtcNow, subtotal))
                    return Results.BadRequest(new { message = "This coupon is invalid, expired or not applicable to this order." });
                discountAmount = coupon.CalculateDiscount(subtotal);
            }
            var settings = await db.StoreSettings.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, ct);
            var shippingAmount = settings?.DefaultShippingFee ?? 0m;
            if (settings?.FreeShippingThreshold is decimal threshold && subtotal >= threshold) shippingAmount = 0m;
            if (shippingAmount > 0 && !string.Equals(currencies[0], settings?.DefaultCurrency, StringComparison.OrdinalIgnoreCase))
                return Results.BadRequest(new { message = "The store shipping fee currency does not match the product currency. Contact the store administrator." });
            await using var transaction = await db.Database.BeginTransactionAsync(ct);
            if (coupon is not null)
            {
                var redeemed = await db.DiscountCoupons.Where(x => x.Id == coupon.Id && x.IsActive &&
                    (!x.MaxRedemptions.HasValue || x.RedemptionCount < x.MaxRedemptions.Value))
                    .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.RedemptionCount, x => x.RedemptionCount + 1), ct);
                if (redeemed == 0) return Results.Conflict(new { message = "This coupon has reached its redemption limit." });
            }
            var order = new Order(customer.FullName, customer.Email, customer.Phone, currencies[0], subtotal, shippingAmount, lines,
                address.RecipientName, address.Phone, address.AddressLine1, address.AddressLine2, address.City, address.Region, address.PostalCode, address.Country,
                discountAmount, coupon?.Code);
            foreach (var group in requested.GroupBy(x => x.ProductId))
            {
                var product = products.Single(x => x.Id == group.Key);
                var quantity = group.Sum(x => x.Quantity);
                product.AdjustStock(-quantity);
                db.InventoryMovements.Add(new InventoryMovement(product.Id, product.Name, product.Sku, -quantity,
                    product.StockQuantity, "OrderPlaced", order.OrderNumber));
                foreach (var item in group.Where(x => x.VariantId.HasValue))
                {
                    var variant = variants.Single(x => x.Id == item.VariantId);
                    variant.AdjustStock(-item.Quantity);
                }
            }
            db.Orders.Add(order);
            db.StoreNotifications.Add(new StoreNotification(customer.Id,
                "Order received", "تم استلام طلبك",
                $"Your order {order.OrderNumber} has been received and is awaiting payment confirmation.",
                $"تم استلام طلبك رقم {order.OrderNumber} وهو بانتظار تأكيد الدفع.", "Order"));
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
            return Results.Created($"/api/v1/account/orders", new { order.Id, order.OrderNumber, order.Status, order.PaymentStatus, order.Currency, order.Subtotal, order.ShippingAmount, order.DiscountAmount, order.CouponCode, order.Total, order.CreatedAt, order.ShippingRecipientName, order.ShippingPhone, order.ShippingAddressLine1, order.ShippingAddressLine2, order.ShippingCity, order.ShippingRegion, order.ShippingPostalCode, order.ShippingCountry });
        });

        account.MapGet("/notifications", async Task<IResult> (HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            return Results.Ok(await db.StoreNotifications.AsNoTracking()
                .Where(x => x.CustomerId == id)
                .OrderByDescending(x => x.CreatedAt)
                .Take(100)
                .Select(x => new { x.Id, x.Title, x.TitleAr, x.Message, x.MessageAr, x.Type, x.IsRead, x.CreatedAt })
                .ToListAsync(ct));
        });

        account.MapPut("/notifications/{notificationId:guid}/read", async Task<IResult> (Guid notificationId, HttpContext http, SportStoreDbContext db, IConfiguration config, CancellationToken ct) =>
        {
            var id = Tokens.ReadCustomerId(http, config);
            if (id is null) return Results.Unauthorized();
            var notification = await db.StoreNotifications.SingleOrDefaultAsync(x => x.Id == notificationId && x.CustomerId == id, ct);
            if (notification is null) return Results.NotFound();
            notification.MarkRead();
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        return endpoints;
    }

    private static bool AuthConfigured(IConfiguration config) => (config["CustomerAuth:SigningKey"]?.Length ?? 0) >= 32;
    public sealed record RegisterRequest(string FullName, string Email, string Password, string? Phone);
    public sealed record LoginRequest(string Email, string Password);
    public sealed record ProfileRequest(string FullName, string? Phone);
    public sealed record CartSyncLine(Guid ProductId, int Quantity, Guid? VariantId = null);
    public sealed record CartSyncRequest(List<CartSyncLine> Items);
    public sealed record CheckoutLine(Guid ProductId, int Quantity, Guid? VariantId = null);
    public sealed record CheckoutRequest(List<CheckoutLine> Items, Guid? AddressId, string? CouponCode = null);
    public sealed record AddressRequest(string RecipientName, string Phone, string AddressLine1, string? AddressLine2,
        string City, string? Region, string? PostalCode, string Country, bool IsDefault);
    private static string? ValidateAddress(AddressRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.RecipientName) || request.RecipientName.Trim().Length > 180) return "Enter a valid recipient name.";
        if (string.IsNullOrWhiteSpace(request.Phone) || request.Phone.Trim().Length > 40) return "Enter a valid phone number.";
        if (string.IsNullOrWhiteSpace(request.AddressLine1) || request.AddressLine1.Trim().Length > 250) return "Enter a valid address.";
        if (string.IsNullOrWhiteSpace(request.City) || request.City.Trim().Length > 120) return "Enter a valid city.";
        if (string.IsNullOrWhiteSpace(request.Country) || request.Country.Trim().Length > 100) return "Enter a valid country.";
        return null;
    }

    private static class Passwords
    {
        private const int Iterations = 210000;
        public static string Hash(string password)
        {
            var salt = RandomNumberGenerator.GetBytes(16);
            var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, 32);
            return $"{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
        }
        public static bool Verify(string password, string encoded)
        {
            try
            {
                var parts = encoded.Split('.');
                if (parts.Length != 3 || !int.TryParse(parts[0], out var iterations) || iterations < 100000) return false;
                var salt = Convert.FromBase64String(parts[1]);
                var expected = Convert.FromBase64String(parts[2]);
                var actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, expected.Length);
                return CryptographicOperations.FixedTimeEquals(actual, expected);
            }
            catch { return false; }
        }
    }

    private static class Tokens
    {
        public static string Create(Guid customerId, IConfiguration config)
        {
            var expiry = DateTimeOffset.UtcNow.AddDays(7).ToUnixTimeSeconds();
            var payload = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{customerId:N}|{expiry}")).TrimEnd('=').Replace('+', '-').Replace('/', '_');
            var signature = HMACSHA256.HashData(Encoding.UTF8.GetBytes(config["CustomerAuth:SigningKey"]!), Encoding.UTF8.GetBytes(payload));
            var encoded = Convert.ToBase64String(signature).TrimEnd('=').Replace('+', '-').Replace('/', '_');
            return $"{payload}.{encoded}";
        }
        public static Guid? ReadCustomerId(HttpContext http, IConfiguration config)
        {
            if (!AuthConfigured(config) || !http.Request.Headers["Authorization"].ToString().StartsWith("Bearer ", StringComparison.Ordinal)) return null;
            var parts = http.Request.Headers.Authorization.ToString()[7..].Split('.');
            if (parts.Length != 2) return null;
            try
            {
                var expected = HMACSHA256.HashData(Encoding.UTF8.GetBytes(config["CustomerAuth:SigningKey"]!), Encoding.UTF8.GetBytes(parts[0]));
                var supplied = Convert.FromBase64String(parts[1].Replace('-', '+').Replace('_', '/') + new string('=', (4 - parts[1].Length % 4) % 4));
                if (!CryptographicOperations.FixedTimeEquals(expected, supplied)) return null;
                var payload = parts[0].Replace('-', '+').Replace('_', '/') + new string('=', (4 - parts[0].Length % 4) % 4);
                var fields = Encoding.UTF8.GetString(Convert.FromBase64String(payload)).Split('|');
                if (fields.Length != 2 || !Guid.TryParseExact(fields[0], "N", out var id) ||
                    !long.TryParse(fields[1], out var expiry) || expiry < DateTimeOffset.UtcNow.ToUnixTimeSeconds()) return null;
                return id;
            }
            catch { return null; }
        }
    }
}
