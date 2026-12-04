using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205120000_CustomerAddresses")]
public sealed class CustomerAddresses : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "customer_addresses",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                CustomerId = table.Column<Guid>(type: "uuid", nullable: false),
                RecipientName = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: false),
                Phone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                AddressLine1 = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: false),
                AddressLine2 = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: true),
                City = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                Region = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                PostalCode = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                Country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                IsDefault = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_customer_addresses", x => x.Id);
                table.ForeignKey("FK_customer_addresses_customers_CustomerId", x => x.CustomerId, "customers", "Id", onDelete: ReferentialAction.Cascade);
            });
        migrationBuilder.CreateIndex("IX_customer_addresses_CustomerId_IsDefault", "customer_addresses", new[] { "CustomerId", "IsDefault" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("customer_addresses");
}
