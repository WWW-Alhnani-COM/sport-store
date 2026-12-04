using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205170000_ProductVariants")]
public sealed class ProductVariants : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "product_variants",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: false),
                NameAr = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: true),
                Sku = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Price = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                StockQuantity = table.Column<int>(type: "integer", nullable: false),
                IsActive = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_product_variants", x => x.Id);
                table.ForeignKey("FK_product_variants_products_ProductId", x => x.ProductId, "products", "Id", onDelete: ReferentialAction.Cascade);
            });
        migrationBuilder.CreateIndex("IX_product_variants_Sku", "product_variants", "Sku", unique: true);
        migrationBuilder.CreateIndex("IX_product_variants_ProductId_IsActive", "product_variants", new[] { "ProductId", "IsActive" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("product_variants");
}
