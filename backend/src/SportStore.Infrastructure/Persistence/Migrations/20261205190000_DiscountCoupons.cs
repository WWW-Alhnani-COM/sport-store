using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205190000_DiscountCoupons")]
public sealed class DiscountCoupons : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "discount_coupons",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Code = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                DescriptionAr = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                DiscountType = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                DiscountValue = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                MinimumSubtotal = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                MaximumDiscount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: true),
                StartsAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                EndsAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                MaxRedemptions = table.Column<int>(type: "integer", nullable: true),
                RedemptionCount = table.Column<int>(type: "integer", nullable: false),
                IsActive = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_discount_coupons", x => x.Id));
        migrationBuilder.CreateIndex("IX_discount_coupons_Code", "discount_coupons", "Code", unique: true);
        migrationBuilder.CreateIndex("IX_discount_coupons_IsActive_StartsAt_EndsAt", "discount_coupons", new[] { "IsActive", "StartsAt", "EndsAt" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("discount_coupons");
}
