using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;

namespace ECommerce.Infrastructure.Persistence;

public sealed class ECommerceDbContextFactory : IDesignTimeDbContextFactory<ECommerceDbContext>
{
    private const string ConnectionStringName = "DefaultConnection";
    private const string ApiUserSecretsId = "011aec30-158e-4e90-9e80-a33ade555847";

    public ECommerceDbContext CreateDbContext(string[] args)
    {
        var configuration = BuildConfiguration();

        var connectionString = configuration.GetConnectionString(ConnectionStringName);

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                $"The connection string '{ConnectionStringName}' was not found in configuration. " +
                "Configure it via ConnectionStrings:DefaultConnection in appsettings.json, " +
                "the API project's User Secrets, or the DefaultConnection environment variable.");
        }

        var optionsBuilder = new DbContextOptionsBuilder<ECommerceDbContext>();
        optionsBuilder.UseNpgsql(connectionString, npgsqlOptions =>
        {
            npgsqlOptions.MigrationsAssembly(typeof(ECommerceDbContext).Assembly);
        });

        return new ECommerceDbContext(optionsBuilder.Options, new TenantContext());
    }

    private static IConfiguration BuildConfiguration()
    {
        var appSettingsPath = FindApiAppSettingsPath();

        var builder = new ConfigurationBuilder();

        if (appSettingsPath is not null)
        {
            builder.AddJsonFile(appSettingsPath, optional: true, reloadOnChange: false);
        }

        builder.AddUserSecrets(ApiUserSecretsId, true);
        builder.AddEnvironmentVariables();

        return builder.Build();
    }

    private static string? FindApiAppSettingsPath()
    {
        var candidates = new[]
        {
            Path.Combine(Directory.GetCurrentDirectory(), "src", "ECommerce.API", "appsettings.json"),
            Path.Combine(Directory.GetCurrentDirectory(), "ECommerce.API", "appsettings.json"),
        };

        foreach (var candidate in candidates)
        {
            if (File.Exists(candidate))
            {
                return candidate;
            }
        }

        return null;
    }
}
