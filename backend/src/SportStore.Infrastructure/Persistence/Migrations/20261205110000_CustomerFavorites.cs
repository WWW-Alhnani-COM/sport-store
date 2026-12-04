using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205110000_CustomerFavorites")]
public sealed class CustomerFavorites : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "customer_favorites",
            columns: table => new
            {
                CustomerId = table.Column<Guid>(type: "uuid", nullable: false),
                ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_customer_favorites", x => new { x.CustomerId, x.ProductId });
                table.ForeignKey("FK_customer_favorites_customers_CustomerId", x => x.CustomerId, "customers", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_customer_favorites_products_ProductId", x => x.ProductId, "products", "Id", onDelete: ReferentialAction.Cascade);
            });
        migrationBuilder.CreateIndex("IX_customer_favorites_ProductId_CreatedAt", "customer_favorites", new[] { "ProductId", "CreatedAt" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("customer_favorites");
}
