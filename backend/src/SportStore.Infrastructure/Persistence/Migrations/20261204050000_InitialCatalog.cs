using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261204050000_InitialCatalog")]
public sealed class InitialCatalog : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "categories",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                NameAr = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                Slug = table.Column<string>(type: "character varying(140)", maxLength: 140, nullable: false),
                Description = table.Column<string>(type: "text", nullable: true),
                DescriptionAr = table.Column<string>(type: "text", nullable: true),
                ImageUrl = table.Column<string>(type: "text", nullable: true),
                ParentCategoryId = table.Column<Guid>(type: "uuid", nullable: true),
                IsActive = table.Column<bool>(type: "boolean", nullable: false),
                SortOrder = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_categories", x => x.Id));

        migrationBuilder.CreateTable(
            name: "products",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                CategoryId = table.Column<Guid>(type: "uuid", nullable: true),
                Name = table.Column<string>(type: "character varying(220)", maxLength: 220, nullable: false),
                NameAr = table.Column<string>(type: "character varying(220)", maxLength: 220, nullable: true),
                Slug = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                Sku = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Description = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: false),
                DescriptionAr = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: true),
                ImageUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                BasePrice = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                StockQuantity = table.Column<int>(type: "integer", nullable: false),
                IsFeatured = table.Column<bool>(type: "boolean", nullable: false),
                IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_products", x => x.Id);
                table.ForeignKey(
                    name: "FK_products_categories_CategoryId",
                    column: x => x.CategoryId,
                    principalTable: "categories",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.SetNull);
            });

        migrationBuilder.CreateIndex(name: "IX_categories_Slug", table: "categories", column: "Slug", unique: true);
        migrationBuilder.CreateIndex(name: "IX_categories_IsActive_SortOrder", table: "categories", columns: new[] { "IsActive", "SortOrder" });
        migrationBuilder.CreateIndex(name: "IX_products_Slug", table: "products", column: "Slug", unique: true);
        migrationBuilder.CreateIndex(name: "IX_products_Sku", table: "products", column: "Sku", unique: true);
        migrationBuilder.CreateIndex(name: "IX_products_IsPublished_CreatedAt", table: "products", columns: new[] { "IsPublished", "CreatedAt" });
        migrationBuilder.CreateIndex(name: "IX_products_CategoryId", table: "products", column: "CategoryId");

        var ids = new[]
        {
            Guid.Parse("10000000-0000-0000-0000-000000000001"),
            Guid.Parse("10000000-0000-0000-0000-000000000002"),
            Guid.Parse("10000000-0000-0000-0000-000000000003"),
            Guid.Parse("10000000-0000-0000-0000-000000000004")
        };
        migrationBuilder.InsertData(
            table: "categories",
            columns: new[] { "Id", "Name", "NameAr", "Slug", "Description", "DescriptionAr", "ImageUrl", "ParentCategoryId", "IsActive", "SortOrder" },
            values: new object[,]
            {
                { ids[0], "Running", "الجري", "running", "Essentials for every stride.", "مستلزمات مناسبة لكل خطوة.", null!, null!, true, 1 },
                { ids[1], "Training", "التدريب", "training", "Equipment for strength and focus.", "معدات للقوة والتركيز.", null!, null!, true, 2 },
                { ids[2], "Football", "كرة القدم", "football", "Gear for every moment on the pitch.", "معدات لكل لحظة داخل الملعب.", null!, null!, true, 3 },
                { ids[3], "Outdoor", "الأنشطة الخارجية", "outdoor", "Gear for your next adventure.", "معدات لمغامرتك القادمة.", null!, null!, true, 4 }
            });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "products");
        migrationBuilder.DropTable(name: "categories");
    }
}
