using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using ECommerce.Application.Authorization;

namespace ECommerce.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAuthorizationHandler, PermissionRequirementHandler>();

        return services;
    }
}
