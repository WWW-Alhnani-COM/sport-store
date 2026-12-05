using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261206040000_AdminAuditAndNotifications")]
public sealed class AdminAuditAndNotifications : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "admin_audit_logs",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                ActorEmail = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: false),
                Action = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                HttpMethod = table.Column<string>(type: "character varying(12)", maxLength: 12, nullable: false),
                Path = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                StatusCode = table.Column<int>(type: "integer", nullable: false),
                IpAddress = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                UserAgent = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_admin_audit_logs", x => x.Id));

        migrationBuilder.CreateTable(
            name: "store_notifications",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                CustomerId = table.Column<Guid>(type: "uuid", nullable: true),
                Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                TitleAr = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                Message = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                MessageAr = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                Type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                IsRead = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_store_notifications", x => x.Id);
                table.ForeignKey("FK_store_notifications_customers_CustomerId", x => x.CustomerId, "customers", "Id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_admin_audit_logs_CreatedAt", "admin_audit_logs", "CreatedAt");
        migrationBuilder.CreateIndex("IX_admin_audit_logs_ActorEmail_CreatedAt", "admin_audit_logs", new[] { "ActorEmail", "CreatedAt" });
        migrationBuilder.CreateIndex("IX_store_notifications_CustomerId_CreatedAt", "store_notifications", new[] { "CustomerId", "CreatedAt" });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "store_notifications");
        migrationBuilder.DropTable(name: "admin_audit_logs");
    }
}
