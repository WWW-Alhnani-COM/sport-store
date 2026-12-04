using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SportStore.Infrastructure.Persistence;

namespace SportStore.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSportStoreInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (!string.IsNullOrWhiteSpace(connectionString))
            services.AddDbContext<SportStoreDbContext>(options => options.UseNpgsql(connectionString));
        return services;
    }
}
