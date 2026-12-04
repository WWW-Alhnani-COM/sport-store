using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261205140000_StorefrontCms")]
public sealed class StorefrontCms : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "store_content_pages",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Slug = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                TitleAr = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                Body = table.Column<string>(type: "character varying(20000)", maxLength: 20000, nullable: false),
                BodyAr = table.Column<string>(type: "character varying(20000)", maxLength: 20000, nullable: true),
                IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_store_content_pages", x => x.Id));

        migrationBuilder.CreateTable(
            name: "store_banners",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                TitleAr = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                Subtitle = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                SubtitleAr = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                ImageUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                MobileImageUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                LinkUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                SortOrder = table.Column<int>(type: "integer", nullable: false),
                IsActive = table.Column<bool>(type: "boolean", nullable: false),
                StartsAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                EndsAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_store_banners", x => x.Id));

        migrationBuilder.CreateIndex("IX_store_content_pages_Slug", "store_content_pages", "Slug", unique: true);
        migrationBuilder.CreateIndex("IX_store_content_pages_IsPublished_UpdatedAt", "store_content_pages", new[] { "IsPublished", "UpdatedAt" });
        migrationBuilder.CreateIndex("IX_store_banners_IsActive_SortOrder", "store_banners", new[] { "IsActive", "SortOrder" });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("store_banners");
        migrationBuilder.DropTable("store_content_pages");
    }
}
