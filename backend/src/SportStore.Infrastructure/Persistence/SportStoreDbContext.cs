using Microsoft.EntityFrameworkCore;
using SportStore.Domain.Catalog;
using SportStore.Domain.Customers;
using SportStore.Domain.Operations;
using SportStore.Domain.Storefront;

namespace SportStore.Infrastructure.Persistence;

public sealed class SportStoreDbContext(DbContextOptions<SportStoreDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<CustomerFavorite> CustomerFavorites => Set<CustomerFavorite>();
    public DbSet<CustomerCartItem> CustomerCartItems => Set<CustomerCartItem>();
    public DbSet<CustomerAddress> CustomerAddresses => Set<CustomerAddress>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<InventoryMovement> InventoryMovements => Set<InventoryMovement>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<DiscountCoupon> DiscountCoupons => Set<DiscountCoupon>();
    public DbSet<StoreContentPage> StoreContentPages => Set<StoreContentPage>();
    public DbSet<StoreBanner> StoreBanners => Set<StoreBanner>();
    public DbSet<StoreSettings> StoreSettings => Set<StoreSettings>();
    public DbSet<AdminAuditLog> AdminAuditLogs => Set<AdminAuditLog>();
    public DbSet<StoreNotification> StoreNotifications => Set<StoreNotification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AdminAuditLog>(entity =>
        {
            entity.ToTable("admin_audit_logs");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.ActorEmail).HasMaxLength(254).IsRequired();
            entity.Property(x => x.Action).HasMaxLength(80).IsRequired();
            entity.Property(x => x.HttpMethod).HasMaxLength(12).IsRequired();
            entity.Property(x => x.Path).HasMaxLength(500).IsRequired();
            entity.Property(x => x.IpAddress).HasMaxLength(64);
            entity.Property(x => x.UserAgent).HasMaxLength(500);
            entity.HasIndex(x => x.CreatedAt);
            entity.HasIndex(x => new { x.ActorEmail, x.CreatedAt });
        });
        modelBuilder.Entity<StoreNotification>(entity =>
        {
            entity.ToTable("store_notifications");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).HasMaxLength(200).IsRequired();
            entity.Property(x => x.TitleAr).HasMaxLength(200);
            entity.Property(x => x.Message).HasMaxLength(2000).IsRequired();
            entity.Property(x => x.MessageAr).HasMaxLength(2000);
            entity.Property(x => x.Type).HasMaxLength(30).IsRequired();
            entity.HasIndex(x => new { x.CustomerId, x.CreatedAt });
            entity.HasOne<Customer>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<DiscountCoupon>(entity =>
        {
            entity.ToTable("discount_coupons");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Code).HasMaxLength(40).IsRequired();
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.Property(x => x.DescriptionAr).HasMaxLength(500);
            entity.Property(x => x.DiscountType).HasMaxLength(20).IsRequired();
            entity.Property(x => x.DiscountValue).HasPrecision(18, 2);
            entity.Property(x => x.MinimumSubtotal).HasPrecision(18, 2);
            entity.Property(x => x.MaximumDiscount).HasPrecision(18, 2);
            entity.HasIndex(x => x.Code).IsUnique();
            entity.HasIndex(x => new { x.IsActive, x.StartsAt, x.EndsAt });
        });
        modelBuilder.Entity<StoreSettings>(entity =>
        {
            entity.ToTable("store_settings");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.StoreName).HasMaxLength(200).IsRequired();
            entity.Property(x => x.StoreNameAr).HasMaxLength(200);
            entity.Property(x => x.LogoUrl).HasMaxLength(2048);
            entity.Property(x => x.HeroImageUrl).HasMaxLength(2048);
            entity.Property(x => x.SupportEmail).HasMaxLength(254);
            entity.Property(x => x.SupportPhone).HasMaxLength(40);
            entity.Property(x => x.WhatsAppNumber).HasMaxLength(40);
            entity.Property(x => x.DefaultCurrency).HasMaxLength(3).IsRequired();
            entity.Property(x => x.DefaultShippingFee).HasPrecision(18, 2);
            entity.Property(x => x.FreeShippingThreshold).HasPrecision(18, 2);
            entity.Property(x => x.ShippingNotice).HasMaxLength(1000);
            entity.Property(x => x.ShippingNoticeAr).HasMaxLength(1000);
        });
        modelBuilder.Entity<StoreContentPage>(entity =>
        {
            entity.ToTable("store_content_pages");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Slug).HasMaxLength(100).IsRequired();
            entity.Property(x => x.Title).HasMaxLength(200).IsRequired();
            entity.Property(x => x.TitleAr).HasMaxLength(200);
            entity.Property(x => x.Body).HasMaxLength(20000).IsRequired();
            entity.Property(x => x.BodyAr).HasMaxLength(20000);
            entity.HasIndex(x => x.Slug).IsUnique();
            entity.HasIndex(x => new { x.IsPublished, x.UpdatedAt });
        });
        modelBuilder.Entity<StoreBanner>(entity =>
        {
            entity.ToTable("store_banners");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).HasMaxLength(200).IsRequired();
            entity.Property(x => x.TitleAr).HasMaxLength(200);
            entity.Property(x => x.Subtitle).HasMaxLength(500);
            entity.Property(x => x.SubtitleAr).HasMaxLength(500);
            entity.Property(x => x.ImageUrl).HasMaxLength(2048);
            entity.Property(x => x.MobileImageUrl).HasMaxLength(2048);
            entity.Property(x => x.LinkUrl).HasMaxLength(2048);
            entity.HasIndex(x => new { x.IsActive, x.SortOrder });
        });
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.ToTable("customers");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.FullName).HasMaxLength(180).IsRequired();
            entity.Property(x => x.Email).HasMaxLength(254).IsRequired();
            entity.Property(x => x.NormalizedEmail).HasMaxLength(254).IsRequired();
            entity.Property(x => x.PasswordHash).HasMaxLength(512).IsRequired();
            entity.Property(x => x.Phone).HasMaxLength(40);
            entity.HasIndex(x => x.NormalizedEmail).IsUnique();
        });
        modelBuilder.Entity<CustomerAddress>(entity =>
        {
            entity.ToTable("customer_addresses");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.RecipientName).HasMaxLength(180).IsRequired();
            entity.Property(x => x.Phone).HasMaxLength(40).IsRequired();
            entity.Property(x => x.AddressLine1).HasMaxLength(250).IsRequired();
            entity.Property(x => x.AddressLine2).HasMaxLength(250);
            entity.Property(x => x.City).HasMaxLength(120).IsRequired();
            entity.Property(x => x.Region).HasMaxLength(120);
            entity.Property(x => x.PostalCode).HasMaxLength(30);
            entity.Property(x => x.Country).HasMaxLength(100).IsRequired();
            entity.HasIndex(x => new { x.CustomerId, x.IsDefault });
            entity.HasOne<Customer>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<CustomerFavorite>(entity =>
        {
            entity.ToTable("customer_favorites");
            entity.HasKey(x => new { x.CustomerId, x.ProductId });
            entity.HasIndex(x => new { x.ProductId, x.CreatedAt });
            entity.HasOne<Customer>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<CustomerCartItem>(entity =>
        {
            entity.ToTable("customer_cart_items");
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.CustomerId, x.UpdatedAt });
            entity.HasIndex(x => new { x.ProductId, x.VariantId });
            entity.HasOne<Customer>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<ProductVariant>().WithMany().HasForeignKey(x => x.VariantId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<Category>(entity =>
        {
            entity.ToTable("categories");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(120).IsRequired();
            entity.Property(x => x.NameAr).HasMaxLength(120);
            entity.Property(x => x.Slug).HasMaxLength(140).IsRequired();
            entity.HasIndex(x => x.Slug).IsUnique();
            entity.HasIndex(x => new { x.IsActive, x.SortOrder });
        });
        modelBuilder.Entity<InventoryMovement>(entity =>
        {
            entity.ToTable("inventory_movements");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.ProductName).HasMaxLength(220).IsRequired();
            entity.Property(x => x.Sku).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Reason).HasMaxLength(120).IsRequired();
            entity.Property(x => x.Note).HasMaxLength(1000);
            entity.HasIndex(x => new { x.ProductId, x.CreatedAt });
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
        });
        modelBuilder.Entity<Order>(entity =>
        {
            entity.ToTable("orders");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.OrderNumber).HasMaxLength(40).IsRequired();
            entity.HasIndex(x => x.OrderNumber).IsUnique();
            entity.Property(x => x.CustomerName).HasMaxLength(180).IsRequired();
            entity.Property(x => x.CustomerEmail).HasMaxLength(254);
            entity.Property(x => x.CustomerPhone).HasMaxLength(40);
            entity.Property(x => x.ShippingRecipientName).HasMaxLength(180);
            entity.Property(x => x.ShippingPhone).HasMaxLength(40);
            entity.Property(x => x.ShippingAddressLine1).HasMaxLength(250);
            entity.Property(x => x.ShippingAddressLine2).HasMaxLength(250);
            entity.Property(x => x.ShippingCity).HasMaxLength(120);
            entity.Property(x => x.ShippingRegion).HasMaxLength(120);
            entity.Property(x => x.ShippingPostalCode).HasMaxLength(30);
            entity.Property(x => x.ShippingCountry).HasMaxLength(100);
            entity.Property(x => x.Status).HasMaxLength(30).IsRequired();
            entity.Property(x => x.PaymentStatus).HasMaxLength(30).IsRequired();
            entity.Property(x => x.Currency).HasMaxLength(3).IsRequired();
            entity.Property(x => x.Subtotal).HasPrecision(18, 2);
            entity.Property(x => x.ShippingAmount).HasPrecision(18, 2);
            entity.Property(x => x.DiscountAmount).HasPrecision(18, 2);
            entity.Property(x => x.CouponCode).HasMaxLength(40);
            entity.Property(x => x.Total).HasPrecision(18, 2);
            entity.HasIndex(x => new { x.Status, x.CreatedAt });
            entity.HasMany(x => x.Items).WithOne().HasForeignKey(x => x.OrderId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.ToTable("order_items");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.ProductName).HasMaxLength(220).IsRequired();
            entity.Property(x => x.Sku).HasMaxLength(80).IsRequired();
            entity.Property(x => x.VariantName).HasMaxLength(180);
            entity.Property(x => x.UnitPrice).HasPrecision(18, 2);
            entity.Property(x => x.LineTotal).HasPrecision(18, 2);
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.SetNull);
            entity.HasOne<ProductVariant>().WithMany().HasForeignKey(x => x.VariantId).OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<ProductVariant>(entity =>
        {
            entity.ToTable("product_variants");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(180).IsRequired();
            entity.Property(x => x.NameAr).HasMaxLength(180);
            entity.Property(x => x.Sku).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Price).HasPrecision(18, 2);
            entity.HasIndex(x => x.Sku).IsUnique();
            entity.HasIndex(x => new { x.ProductId, x.IsActive });
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.ToTable("product_images");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Url).HasMaxLength(2048).IsRequired();
            entity.HasIndex(x => new { x.ProductId, x.SortOrder });
            entity.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<Product>(entity =>
        {
            entity.ToTable("products");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(220).IsRequired();
            entity.Property(x => x.Brand).HasMaxLength(80).IsRequired();
            entity.Property(x => x.NameAr).HasMaxLength(220);
            entity.Property(x => x.Slug).HasMaxLength(240).IsRequired();
            entity.Property(x => x.Sku).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Description).HasMaxLength(4000).IsRequired();
            entity.Property(x => x.DescriptionAr).HasMaxLength(4000);
            entity.Property(x => x.ImageUrl).HasMaxLength(2048);
            entity.Property(x => x.Currency).HasMaxLength(3).IsRequired();
            entity.Property(x => x.BasePrice).HasPrecision(18, 2);
            entity.HasIndex(x => x.Slug).IsUnique();
            entity.HasIndex(x => x.Sku).IsUnique();
            entity.HasIndex(x => new { x.IsPublished, x.CreatedAt });
            entity.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
