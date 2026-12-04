using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205160000_StoreSettings")]
public sealed class StoreSettingsMigration : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "store_settings",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false),
                StoreName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                StoreNameAr = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                LogoUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                SupportEmail = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: true),
                SupportPhone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                WhatsAppNumber = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                DefaultCurrency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                DefaultShippingFee = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                FreeShippingThreshold = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: true),
                ShippingNotice = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                ShippingNoticeAr = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_store_settings", x => x.Id));

        migrationBuilder.InsertData(
            table: "store_settings",
            columns: new[] { "Id", "StoreName", "StoreNameAr", "LogoUrl", "SupportEmail", "SupportPhone", "WhatsAppNumber", "DefaultCurrency", "DefaultShippingFee", "FreeShippingThreshold", "ShippingNotice", "ShippingNoticeAr", "UpdatedAt" },
            values: new object[] { 1, "SPORT STORE", "سبورت ستور", null, null, null, null, "USD", 0m, null, "Shipping fee will be confirmed by the store.", "سيتم تأكيد تكلفة الشحن من المتجر.", new DateTimeOffset(2026, 12, 5, 0, 0, 0, TimeSpan.Zero) });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("store_settings");
}
