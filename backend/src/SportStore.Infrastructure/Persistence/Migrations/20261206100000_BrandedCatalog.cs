using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure.Persistence.Migrations;

[DbContext(typeof(SportStoreDbContext))]
[Migration("20261206100000_BrandedCatalog")]
public sealed class BrandedCatalog : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(name: "Brand", table: "products",
            type: "character varying(80)", maxLength: 80, nullable: false, defaultValue: "");
        migrationBuilder.Sql("""
            INSERT INTO "products"
                ("Id","CategoryId","Name","NameAr","Brand","Slug","Sku","Description","DescriptionAr","ImageUrl","Currency","BasePrice","StockQuantity","IsFeatured","IsPublished","CreatedAt")
            VALUES
            ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Nike Pegasus 42','نايكي بيغاسوس 42','Nike','nike-pegasus-42','NIKE-PEGASUS-42','Men’s road running shoes. Official US list price: $145.','حذاء جري للطرق للرجال.',NULL,'USD',145,0,TRUE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','Nike Revolution 8','نايكي ريفولوشن 8','Nike','nike-revolution-8','NIKE-REVOLUTION-8','Women’s road running shoes. Official US list price: $75.','حذاء جري للطرق للنساء.',NULL,'USD',75,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000002','Nike Free Metcon 7','نايكي فري ميتكون 7','Nike','nike-free-metcon-7','NIKE-FREE-METCON-7','Men’s training shoes. Official US list price: $125.','حذاء تدريب للرجال.',NULL,'USD',125,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000002','Nike Metcon 10','نايكي ميتكون 10','Nike','nike-metcon-10','NIKE-METCON-10','Men’s workout shoes. Official US list price: $155.','حذاء تمارين للرجال.',NULL,'USD',155,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000003','Nike Vapor Speed 3','نايكي فابور سبيد 3','Nike','nike-vapor-speed-3','NIKE-VAPOR-SPEED-3','Football cleats. Official US list price: $115.','حذاء كرة قدم.',NULL,'USD',115,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000001','adidas Runfalcon 6','أديداس رن فالكون 6','adidas','adidas-runfalcon-6','ADIDAS-RUNFALCON-6','Men’s running shoes. Official US list price: $65.','حذاء جري للرجال.',NULL,'USD',65,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000001','adidas Adizero EVO SL 2','أديداس أديزيرو إيفو إس إل 2','adidas','adidas-adizero-evo-sl-2','ADIDAS-EVO-SL-2','Men’s performance running shoes. Official US list price: $150.','حذاء جري رياضي للرجال.',NULL,'USD',150,0,TRUE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000008','10000000-0000-0000-0000-000000000002','adidas Dropset Pro','أديداس دروبسيت برو','adidas','adidas-dropset-pro','ADIDAS-DROPSET-PRO','Men’s training shoes. Official US list price: $150.','حذاء تدريب للرجال.',NULL,'USD',150,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000003','adidas Predator League FG','أديداس بريداتور ليغ إف جي','adidas','adidas-predator-league-fg','ADIDAS-PREDATOR-LEAGUE-FG','Firm ground soccer cleats. Official US list price: $100.','حذاء كرة قدم للأرضيات الطبيعية.',NULL,'USD',100,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000003','adidas adiPure Elite AG','أديداس أدي بيور إيليت إيه جي','adidas','adidas-adipure-elite-ag','ADIDAS-ADIPURE-ELITE-AG','Artificial ground soccer cleats. Official US list price: $260.','حذاء كرة قدم للعشب الصناعي.',NULL,'USD',260,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000011','10000000-0000-0000-0000-000000000001','PUMA Deviate NITRO 4','بوما ديفايت نيترو 4','PUMA','puma-deviate-nitro-4','PUMA-DEVIATE-NITRO-4','Men’s road running shoes. Official US list price: $170.','حذاء جري للطرق للرجال.',NULL,'USD',170,0,TRUE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000012','10000000-0000-0000-0000-000000000001','PUMA Deviate NITRO Elite 4','بوما ديفايت نيترو إيليت 4','PUMA','puma-deviate-nitro-elite-4','PUMA-DEVIATE-ELITE-4','Men’s road running shoes. Official US list price: $250.','حذاء جري احترافي للرجال.',NULL,'USD',250,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000001','PUMA Velocity NITRO 5','بوما فيلوسيتي نيترو 5','PUMA','puma-velocity-nitro-5','PUMA-VELOCITY-NITRO-5','Men’s road running shoes. Official US list price: $140.','حذاء جري يومي للرجال.',NULL,'USD',140,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000014','10000000-0000-0000-0000-000000000003','PUMA FUTURE 9 ULTIMATE','بوما فيوتشر 9 ألتيميت','PUMA','puma-future-9-ultimate','PUMA-FUTURE-9-ULTIMATE','Men’s firm ground soccer cleats. Official US list price: $245.','حذاء كرة قدم للأرضيات الطبيعية.',NULL,'USD',245,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000015','10000000-0000-0000-0000-000000000003','PUMA KING 20 ULTIMATE','بوما كينغ 20 ألتيميت','PUMA','puma-king-20-ultimate','PUMA-KING-20-ULTIMATE','Men’s firm/artificial ground soccer cleats. Official US list price: $220.','حذاء كرة قدم للأرضيات الطبيعية والصناعية.',NULL,'USD',220,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000016','10000000-0000-0000-0000-000000000001','Under Armour Charged Assert 10','أندر آرمر تشارجد أسيرت 10','Under Armour','under-armour-charged-assert-10','UA-CHARGED-ASSERT-10','Men’s running shoes. Official US list price: $75.','حذاء جري للرجال.',NULL,'USD',75,0,TRUE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000017','10000000-0000-0000-0000-000000000001','Under Armour Charged Gemini','أندر آرمر تشارجد جيميني','Under Armour','under-armour-charged-gemini','UA-CHARGED-GEMINI','Men’s running shoes. Official US list price: $110.','حذاء جري للرجال.',NULL,'USD',110,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000018','10000000-0000-0000-0000-000000000002','Under Armour Charged Commit TR 5','أندر آرمر تشارجد كومت تي آر 5','Under Armour','under-armour-charged-commit-tr-5','UA-CHARGED-COMMIT-TR5','Men’s training shoes. Official US list price: $80.','حذاء تدريب للرجال.',NULL,'USD',80,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000019','10000000-0000-0000-0000-000000000002','Under Armour Reign 6','أندر آرمر رين 6','Under Armour','under-armour-reign-6','UA-REIGN-6','Men’s training shoes. Official US list price: $140.','حذاء تدريب للرجال.',NULL,'USD',140,0,FALSE,TRUE,NOW()),
            ('20000000-0000-0000-0000-000000000020','10000000-0000-0000-0000-000000000004','Under Armour Expanse Low Waterproof','أندر آرمر إكسبانس لو ووتر بروف','Under Armour','under-armour-expanse-low-waterproof','UA-EXPANSE-LOW-WP','Men’s waterproof trail running shoes. Official US list price: $135.','حذاء جري خارجي مقاوم للماء.',NULL,'USD',135,0,FALSE,TRUE,NOW())
            ON CONFLICT ("Slug") DO NOTHING;
            """);
    }
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""DELETE FROM "products" WHERE "Id" >= '20000000-0000-0000-0000-000000000001' AND "Id" <= '20000000-0000-0000-0000-000000000020';""");
        migrationBuilder.DropColumn(name: "Brand", table: "products");
    }
}
