using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205130000_OrderShippingAddress")]
public sealed class OrderShippingAddress : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>("ShippingRecipientName", "orders", type: "character varying(180)", maxLength: 180, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingPhone", "orders", type: "character varying(40)", maxLength: 40, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingAddressLine1", "orders", type: "character varying(250)", maxLength: 250, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingAddressLine2", "orders", type: "character varying(250)", maxLength: 250, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingCity", "orders", type: "character varying(120)", maxLength: 120, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingRegion", "orders", type: "character varying(120)", maxLength: 120, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingPostalCode", "orders", type: "character varying(30)", maxLength: 30, nullable: true);
        migrationBuilder.AddColumn<string>("ShippingCountry", "orders", type: "character varying(100)", maxLength: 100, nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn("ShippingRecipientName", "orders");
        migrationBuilder.DropColumn("ShippingPhone", "orders");
        migrationBuilder.DropColumn("ShippingAddressLine1", "orders");
        migrationBuilder.DropColumn("ShippingAddressLine2", "orders");
        migrationBuilder.DropColumn("ShippingCity", "orders");
        migrationBuilder.DropColumn("ShippingRegion", "orders");
        migrationBuilder.DropColumn("ShippingPostalCode", "orders");
        migrationBuilder.DropColumn("ShippingCountry", "orders");
    }
}
