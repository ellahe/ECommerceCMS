using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Sqlite;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
using ECommerce.Infrastructure.Authorization;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;

namespace ECommerce.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "Connection string 'DefaultConnection' is required but was not found in configuration.");

        services.AddDbContext<ECommerceDbContext>((sp, options) =>
        {
            var tenantContext = sp.GetRequiredService<ITenantContext>();
            if (connectionString.StartsWith("DataSource=", StringComparison.OrdinalIgnoreCase))
            {
                options.UseSqlite(connectionString);
            }
            else
            {
                options.UseNpgsql(connectionString, npgsqlOptions =>
                {
                    npgsqlOptions.MigrationsAssembly(typeof(ECommerceDbContext).Assembly.FullName);
                });
            }
        });

        services.AddScoped<ITenantContext, TenantContext>();
        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUser, ECommerce.Infrastructure.Services.CurrentUser.CurrentUser>();
        services.AddScoped<IPermissionService, PermissionService>();

        return services;
    }
}
