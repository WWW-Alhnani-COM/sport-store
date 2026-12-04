using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSportStoreInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var configuredConnection = configuration.GetConnectionString("DefaultConnection");
        if (!string.IsNullOrWhiteSpace(configuredConnection))
        {
            var connectionString = NormalizeConnectionString(configuredConnection);
            services.AddDbContext<SportStoreDbContext>(options => options.UseNpgsql(connectionString));
        }

        return services;
    }

    private static string NormalizeConnectionString(string configuredConnection)
    {
        var value = configuredConnection.Trim();

        // Neon commonly provides a PostgreSQL URI (postgresql://user:password@host/database).
        // Npgsql's connection-string builder expects key/value pairs, so translate the URI.
        if (!value.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) &&
            !value.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
        {
            return value;
        }

        if (!Uri.TryCreate(value, UriKind.Absolute, out var uri) ||
            (uri.Scheme != "postgres" && uri.Scheme != "postgresql"))
        {
            throw new InvalidOperationException(
                "ConnectionStrings:DefaultConnection must be a valid PostgreSQL connection string or URI.");
        }

        var userInfo = Uri.UnescapeDataString(uri.UserInfo);
        var separator = userInfo.IndexOf(':');
        if (separator <= 0 || separator == userInfo.Length - 1)
        {
            throw new InvalidOperationException(
                "The PostgreSQL connection URI must include a username and password.");
        }

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort ? 5432 : uri.Port,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.Trim('/')),
            Username = userInfo[..separator],
            Password = userInfo[(separator + 1)..],
            SslMode = SslMode.Require,
            Pooling = true
        };

        if (string.IsNullOrWhiteSpace(builder.Database))
        {
            throw new InvalidOperationException(
                "The PostgreSQL connection URI must include a database name.");
        }

        return builder.ConnectionString;
    }
}
