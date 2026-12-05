using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261206030000_PersistentCustomerCart")]
public sealed class PersistentCustomerCart : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "customer_cart_items",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                CustomerId = table.Column<Guid>(type: "uuid", nullable: false),
                ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                VariantId = table.Column<Guid>(type: "uuid", nullable: true),
                Quantity = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_customer_cart_items", x => x.Id);
                table.ForeignKey("FK_customer_cart_items_customers_CustomerId", x => x.CustomerId, "customers", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_customer_cart_items_products_ProductId", x => x.ProductId, "products", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_customer_cart_items_product_variants_VariantId", x => x.VariantId, "product_variants", "Id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_customer_cart_items_CustomerId_UpdatedAt", "customer_cart_items", new[] { "CustomerId", "UpdatedAt" });
        migrationBuilder.CreateIndex("IX_customer_cart_items_ProductId_VariantId", "customer_cart_items", new[] { "ProductId", "VariantId" });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "customer_cart_items");
    }
}
