using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261204053000_InventoryAndOrders")]
public sealed class InventoryAndOrders : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "inventory_movements",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                ProductName = table.Column<string>(type: "character varying(220)", maxLength: 220, nullable: false),
                Sku = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                QuantityChange = table.Column<int>(type: "integer", nullable: false),
                StockAfter = table.Column<int>(type: "integer", nullable: false),
                Reason = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                Note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_inventory_movements", x => x.Id);
                table.ForeignKey("FK_inventory_movements_products_ProductId", x => x.ProductId,
                    "products", "Id", onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "orders",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrderNumber = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                CustomerName = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: false),
                CustomerEmail = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: true),
                CustomerPhone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                PaymentStatus = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                Subtotal = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                ShippingAmount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                Total = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_orders", x => x.Id));

        migrationBuilder.CreateTable(
            name: "order_items",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrderId = table.Column<Guid>(type: "uuid", nullable: false),
                ProductId = table.Column<Guid>(type: "uuid", nullable: true),
                ProductName = table.Column<string>(type: "character varying(220)", maxLength: 220, nullable: false),
                Sku = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Quantity = table.Column<int>(type: "integer", nullable: false),
                UnitPrice = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                LineTotal = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_order_items", x => x.Id);
                table.ForeignKey("FK_order_items_orders_OrderId", x => x.OrderId, "orders", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_order_items_products_ProductId", x => x.ProductId, "products", "Id", onDelete: ReferentialAction.SetNull);
            });

        migrationBuilder.CreateIndex("IX_inventory_movements_ProductId_CreatedAt", "inventory_movements", new[] { "ProductId", "CreatedAt" });
        migrationBuilder.CreateIndex("IX_orders_OrderNumber", "orders", "OrderNumber", unique: true);
        migrationBuilder.CreateIndex("IX_orders_Status_CreatedAt", "orders", new[] { "Status", "CreatedAt" });
        migrationBuilder.CreateIndex("IX_order_items_OrderId", "order_items", "OrderId");
        migrationBuilder.CreateIndex("IX_order_items_ProductId", "order_items", "ProductId");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("inventory_movements");
        migrationBuilder.DropTable("order_items");
        migrationBuilder.DropTable("orders");
    }
}
