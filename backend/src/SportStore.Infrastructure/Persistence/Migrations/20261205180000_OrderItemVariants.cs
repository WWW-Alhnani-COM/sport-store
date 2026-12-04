using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205180000_OrderItemVariants")]
public sealed class OrderItemVariants : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<Guid>("VariantId", "order_items", type: "uuid", nullable: true);
        migrationBuilder.AddColumn<string>("VariantName", "order_items", type: "character varying(180)", maxLength: 180, nullable: true);
        migrationBuilder.CreateIndex("IX_order_items_VariantId", "order_items", "VariantId");
        migrationBuilder.AddForeignKey(
            name: "FK_order_items_product_variants_VariantId",
            table: "order_items",
            column: "VariantId",
            principalTable: "product_variants",
            principalColumn: "Id",
            onDelete: ReferentialAction.SetNull);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey("FK_order_items_product_variants_VariantId", "order_items");
        migrationBuilder.DropIndex("IX_order_items_VariantId", "order_items");
        migrationBuilder.DropColumn("VariantId", "order_items");
        migrationBuilder.DropColumn("VariantName", "order_items");
    }
}
