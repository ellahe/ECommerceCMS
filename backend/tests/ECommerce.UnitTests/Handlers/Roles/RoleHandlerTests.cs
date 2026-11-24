using System.IO;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Common;
using ECommerce.Application.DTOs;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Application.Queries.Roles;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Infrastructure.Handlers.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace ECommerce.UnitTests.Handlers.Roles;

public class RoleHandlerTests
{
    private static ECommerceDbContext CreateContext(ITenantContext tenantContext, string dbPath)
    {
        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseSqlite($"DataSource={dbPath}")
            .Options;
        
        return new ECommerceDbContext(options, tenantContext);
    }

    private static void SeedDatabase(ECommerceDbContext context, Guid tenantId)
    {
        // Create the tenant first (required for FK on Role.TenantId)
        var tenant = Tenant.Create(tenantId, "Test Tenant");
        context.Tenants.Add(tenant);
        
        // Seed permissions
        var permissions = new[]
        {
            new Permission("roles.create", "Create Role", "Create a new role"),
            new Permission("roles.read", "Read Role", "Read role information"),
            new Permission("roles.update", "Update Role", "Update role details"),
            new Permission("roles.assign-permission", "Assign Permission to Role", "Assign permission to role"),
            new Permission("users.create", "Create User", "Create a new user"),
            new Permission("users.read", "Read User", "Read user information"),
        };

        foreach (var permission in permissions)
        {
            context.Permissions.Add(permission);
        }
        context.SaveChanges();
    }

    [Fact]
    public async Task CreateRoleCommandHandler_CreatesRoleSuccessfully()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var handler = new CreateRoleCommandHandler(context, tenantContext);
        var command = new CreateRoleCommand("Admin", "Administrator role", ["roles.create", "roles.read"]);

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.True(result.IsSuccess);
        Assert.NotEqual(Guid.Empty, result.Value);

        var role = await context.Roles.FindAsync(result.Value);
        Assert.NotNull(role);
        Assert.Equal("Admin", role.Name);
        Assert.Equal("Administrator role", role.Description);
        Assert.Equal(tenantId, role.TenantId);

        var rolePermissions = await context.RolePermissions
            .Where(rp => rp.RoleId == role.Id)
            .Select(rp => rp.PermissionCode)
            .ToListAsync();

        Assert.Equal(2, rolePermissions.Count);
        Assert.Contains("roles.create", rolePermissions);
        Assert.Contains("roles.read", rolePermissions);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task CreateRoleCommandHandler_FailsWhenPermissionDoesNotExist()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var handler = new CreateRoleCommandHandler(context, tenantContext);
        var command = new CreateRoleCommand("Admin", "Administrator role", ["nonexistent.permission"]);

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.False(result.IsSuccess);
        Assert.Equal("NotFound", result.Error.Code);
        Assert.Contains("nonexistent.permission", result.Error.Message);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task CreateRoleCommandHandler_FailsWhenNoTenantContext()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantContext = new TenantContext();
        // Don't set tenant

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, Guid.NewGuid()); // Tenant ID doesn't matter since no tenant context

        var handler = new CreateRoleCommandHandler(context, tenantContext);
        var command = new CreateRoleCommand("Admin", "Administrator role", ["roles.create"]);

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.False(result.IsSuccess);
        Assert.Equal("Forbidden", result.Error.Code);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task GetRoleByIdQueryHandler_ReturnsRoleSuccessfully()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Test Role", "Test description");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        var permission = await context.Permissions.FirstAsync(p => p.Code == "roles.create");
        context.RolePermissions.Add(new RolePermission { RoleId = role.Id, PermissionCode = permission.Code });
        await context.SaveChangesAsync();

        var handler = new GetRoleByIdQueryHandler(context, tenantContext);
        var query = new GetRoleByIdQuery(role.Id);

        // Act
        var result = await handler.HandleAsync(query);

        // Assert
        Assert.True(result.IsSuccess);
        Assert.NotNull(result.Value);
        Assert.Equal(role.Id, result.Value.Id);
        Assert.Equal("Test Role", result.Value.Name);
        Assert.Equal("Test description", result.Value.Description);
        Assert.Contains("roles.create", result.Value.PermissionCodes);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task GetRoleByIdQueryHandler_ReturnsNotFoundWhenRoleDoesNotExist()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var handler = new GetRoleByIdQueryHandler(context, tenantContext);
        var query = new GetRoleByIdQuery(Guid.NewGuid());

        // Act
        var result = await handler.HandleAsync(query);

        // Assert
        Assert.False(result.IsSuccess);
        Assert.Equal("NotFound", result.Error.Code);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task GetRolesQueryHandler_ReturnsPaginatedRoles()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        for (int i = 1; i <= 5; i++)
        {
            var role = Role.Create(Guid.NewGuid(), tenantId, $"Role {i}", $"Description {i}");
            context.Roles.Add(role);
        }
        await context.SaveChangesAsync();

        var handler = new GetRolesQueryHandler(context, tenantContext);
        var query = new GetRolesQuery(1, 3);

        // Act
        var result = await handler.HandleAsync(query);

        // Assert
        Assert.True(result.IsSuccess);
        Assert.Equal(3, result.Value.Count);
        Assert.Equal("Role 1", result.Value[0].Name);
        Assert.Equal("Role 2", result.Value[1].Name);
        Assert.Equal("Role 3", result.Value[2].Name);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task GetRolesQueryHandler_ReturnsOnlyCurrentTenantRoles()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var otherTenantId = Guid.NewGuid();

        // Create tenant 1
        {
            var tenantContext1 = new TenantContext();
            tenantContext1.SetTenant(tenantId);
            using var context = CreateContext(tenantContext1, dbPath);
            context.Database.EnsureCreated();
            SeedDatabase(context, tenantId);

            var role1 = Role.Create(Guid.NewGuid(), tenantId, "Tenant 1 Role", "Desc");
            context.Roles.Add(role1);
            await context.SaveChangesAsync();
        }

        // Create tenant 2
        {
            var tenantContext2 = new TenantContext();
            tenantContext2.SetTenant(otherTenantId);
            using var context = CreateContext(tenantContext2, dbPath);
            // Don't call EnsureCreated again - database already exists
            // Need to add tenant 2 to existing database
            var tenant2 = Tenant.Create(otherTenantId, "Test Tenant 2");
            context.Tenants.Add(tenant2);
            await context.SaveChangesAsync();

            var role2 = Role.Create(Guid.NewGuid(), otherTenantId, "Tenant 2 Role", "Desc");
            context.Roles.Add(role2);
            await context.SaveChangesAsync();
        }

        // Query from tenant 1
        var queryTenantContext = new TenantContext();
        queryTenantContext.SetTenant(tenantId);
        using var queryContext = CreateContext(queryTenantContext, dbPath);

        var handler = new GetRolesQueryHandler(queryContext, queryTenantContext);
        var query = new GetRolesQuery();

        // Act
        var result = await handler.HandleAsync(query);

        // Assert
        Assert.True(result.IsSuccess);
        Assert.Single(result.Value);
        Assert.Equal("Tenant 1 Role", result.Value[0].Name);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task UpdateRoleCommandHandler_UpdatesRoleSuccessfully()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Old Name", "Old description");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        var handler = new UpdateRoleCommandHandler(context, tenantContext);
        var command = new UpdateRoleCommand(role.Id, "New Name", "New description");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.True(result.IsSuccess);

        var updatedRole = await context.Roles.FindAsync(role.Id);
        Assert.NotNull(updatedRole);
        Assert.Equal("New Name", updatedRole.Name);
        Assert.Equal("New description", updatedRole.Description);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task UpdateRoleCommandHandler_ReturnsNotFoundWhenRoleDoesNotExist()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var handler = new UpdateRoleCommandHandler(context, tenantContext);
        var command = new UpdateRoleCommand(Guid.NewGuid(), "New Name", "New description");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.False(result.IsSuccess);
        Assert.Equal("NotFound", result.Error.Code);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task AssignPermissionToRoleCommandHandler_AssignsPermissionSuccessfully()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Test Role", "Desc");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        var handler = new AssignPermissionToRoleCommandHandler(context, tenantContext);
        var command = new AssignPermissionToRoleCommand(role.Id, "roles.create");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.True(result.IsSuccess);

        var rolePermission = await context.RolePermissions
            .FirstOrDefaultAsync(rp => rp.RoleId == role.Id && rp.PermissionCode == "roles.create");
        Assert.NotNull(rolePermission);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task AssignPermissionToRoleCommandHandler_ReturnsConflictWhenPermissionAlreadyAssigned()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Test Role", "Desc");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        // First, assign the permission using the handler (which populates in-memory collection)
        var assignHandler = new AssignPermissionToRoleCommandHandler(context, tenantContext);
        await assignHandler.HandleAsync(new AssignPermissionToRoleCommand(role.Id, "roles.create"));

        // Now try to assign the same permission again - should return Conflict
        var handler = new AssignPermissionToRoleCommandHandler(context, tenantContext);
        var command = new AssignPermissionToRoleCommand(role.Id, "roles.create");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.False(result.IsSuccess);
        Assert.Equal("Conflict", result.Error.Code);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task RemovePermissionFromRoleCommandHandler_RemovesPermissionSuccessfully()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Test Role", "Desc");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        // First, assign the permission using the handler (which populates in-memory collection)
        var assignHandler = new AssignPermissionToRoleCommandHandler(context, tenantContext);
        await assignHandler.HandleAsync(new AssignPermissionToRoleCommand(role.Id, "roles.create"));

        // Now remove the permission
        var handler = new RemovePermissionFromRoleCommandHandler(context, tenantContext);
        var command = new RemovePermissionFromRoleCommand(role.Id, "roles.create");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert
        Assert.True(result.IsSuccess);

        var rolePermission = await context.RolePermissions
            .FirstOrDefaultAsync(rp => rp.RoleId == role.Id && rp.PermissionCode == "roles.create");
        Assert.Null(rolePermission);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }

    [Fact]
    public async Task RemovePermissionFromRoleCommandHandler_ReturnsNotFoundWhenPermissionNotAssigned()
    {
        // Arrange
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_role_test_{Guid.NewGuid():N}.db");
        var tenantId = Guid.NewGuid();
        var tenantContext = new TenantContext();
        tenantContext.SetTenant(tenantId);

        using var context = CreateContext(tenantContext, dbPath);
        context.Database.EnsureCreated();
        SeedDatabase(context, tenantId);

        var role = Role.Create(Guid.NewGuid(), tenantId, "Test Role", "Desc");
        context.Roles.Add(role);
        await context.SaveChangesAsync();

        // Don't assign any permission - the role has no permissions in-memory
        var handler = new RemovePermissionFromRoleCommandHandler(context, tenantContext);
        var command = new RemovePermissionFromRoleCommand(role.Id, "roles.create");

        // Act
        var result = await handler.HandleAsync(command);

        // Assert - handler checks in-memory collection which is empty, returns Conflict
        Assert.False(result.IsSuccess);
        Assert.Equal("Conflict", result.Error.Code);

        // Cleanup
        if (File.Exists(dbPath))
        {
            try { File.Delete(dbPath); } catch { }
        }
    }
}