using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using ECommerce.Application.Authorization;
using ECommerce.Application.Common;

namespace ECommerce.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAuthorizationHandler, PermissionRequirementHandler>();

        services.AddScoped<ICommandDispatcher, CommandDispatcher>();
        services.AddScoped<IQueryDispatcher, QueryDispatcher>();

        return services;
    }
}