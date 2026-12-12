using ECommerce.API.Authorization;
using ECommerce.API.Middleware;
using ECommerce.Application.CurrentUser;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using ECommerce.IntegrationTests.Auth;

namespace ECommerce.IntegrationTests.Auth;

public class AuthTestFactory : WebApplicationFactory<Program>
{
    private readonly string _dbPath;
    private readonly SqliteConnection _connection;
    private readonly Guid _tenantAId = Guid.NewGuid();
    private readonly Guid _tenantBId = Guid.NewGuid();
    private readonly Guid _userAId = Guid.NewGuid();
    private readonly Guid _userBId = Guid.NewGuid();

    public AuthTestFactory()
    {
        _dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_integration_{Guid.NewGuid():N}.db");
        Environment.SetEnvironmentVariable("ConnectionStrings__DefaultConnection", $"DataSource={_dbPath}");
        Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", "https://localhost:5000");
        Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", "https://localhost:5000");
        Environment.SetEnvironmentVariable("Authentication__Jwt__Key", "test-signing-key-that-is-at-least-32-chars-long");

        _connection = new SqliteConnection($"DataSource={_dbPath}");
        _connection.Open();

        SeedDatabase();
    }

    public Task InitializeAsync() => Task.CompletedTask;

private void SeedDatabase()
        {
            var options = new DbContextOptionsBuilder<ECommerceDbContext>()
                .UseSqlite(_connection)
                .Options;
            var tenantContext = new TenantContext();
            using var db = new ECommerceDbContext(options, tenantContext);
            db.Database.EnsureCreated();

            var tenantA = ECommerce.Domain.Tenants.Tenant.Create(_tenantAId, "Tenant A");
            var tenantB = ECommerce.Domain.Tenants.Tenant.Create(_tenantBId, "Tenant B");
            db.Tenants.AddRange(tenantA, tenantB);
            db.SaveChanges();

            var userA = ECommerce.Domain.Users.User.Create(_userAId, "alice@example.com", "Alice");
            var userB = ECommerce.Domain.Users.User.Create(_userBId, "bob@example.com", "Bob");
            db.Users.AddRange(userA, userB);
            db.SaveChanges();

            tenantContext.SetTenant(_tenantAId);
            var membershipA = ECommerce.Domain.Memberships.Membership.Create(userA, tenantA);
            db.Memberships.Add(membershipA);
            db.SaveChanges();

            // Also give UserA membership in TenantB for cross-tenant tests
            tenantContext.SetTenant(_tenantBId);
            var membershipAInB = ECommerce.Domain.Memberships.Membership.Create(userA, tenantB);
            db.Memberships.Add(membershipAInB);
            db.SaveChanges();

            tenantContext.SetTenant(_tenantBId);
            var membershipB = ECommerce.Domain.Memberships.Membership.Create(userB, tenantB);
            db.Memberships.Add(membershipB);
            db.SaveChanges();
            tenantContext.ClearTenant();
        }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            services.AddAuthentication(TestAuthScheme.Scheme)
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(
                    TestAuthScheme.Scheme, options => { });

            services.AddAuthorization(options =>
            {
                options.DefaultPolicy = new AuthorizationPolicyBuilder(TestAuthScheme.Scheme)
                    .RequireAuthenticatedUser()
                    .Build();

                options.AddPolicy("RequireTenant", policy =>
                {
                    policy.RequireAuthenticatedUser();
                    policy.Requirements.Add(new RequireTenantRequirement());
                });
            });

            services.AddScoped<IAuthorizationHandler, TenantRequirementHandler>();
        });
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            _connection.Dispose();
            try { File.Delete(_dbPath); } catch { }
        }
        base.Dispose(disposing);
    }

    public Guid TenantAId => _tenantAId;
    public Guid TenantBId => _tenantBId;
    public Guid UserAId => _userAId;
    public Guid UserBId => _userBId;
}

public class TenantAuthorizationTests : IClassFixture<AuthTestFactory>
{
    private readonly AuthTestFactory _factory;

    public TenantAuthorizationTests(AuthTestFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Unauthenticated_request_to_protected_endpoint_returns_401()
    {
        var client = _factory.CreateClient();
        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Authenticated_request_without_tenant_context_receives_identity_without_tenant()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);

        var content = await response.Content.ReadAsStringAsync();
        Assert.Contains("\"hasTenant\":false", content);
    }

    [Fact]
    public async Task Authenticated_user_with_valid_membership_can_access_protected_endpoint()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", _factory.TenantAId.ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);

        var content = await response.Content.ReadAsStringAsync();
        Assert.Contains(_factory.TenantAId.ToString(), content);
        Assert.Contains("\"hasTenant\":true", content);
    }

    [Fact]
    public async Task User_belonging_to_tenant_a_cannot_access_tenant_b_by_manipulating_header()
    {
        var client = _factory.CreateClient();
        // UserB only belongs to TenantB, so accessing TenantA should be forbidden
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserBId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", _factory.TenantAId.ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Request_for_non_existent_tenant_returns_404()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", Guid.NewGuid().ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Unauthenticated_request_with_tenant_header_returns_401()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Tenant-Id", _factory.TenantAId.ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Tenant_scoped_endpoint_rejects_request_without_tenant_context()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());

        var response = await client.GetAsync("/api/test/tenant-scoped");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Tenant_scoped_endpoint_allows_request_with_valid_tenant_context()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", _factory.TenantAId.ToString());

        var response = await client.GetAsync("/api/test/tenant-scoped");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);

        var content = await response.Content.ReadAsStringAsync();
        Assert.Contains(_factory.TenantAId.ToString(), content);
    }

    [Fact]
    public async Task Public_endpoint_works_without_tenant_context()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", _factory.UserAId.ToString());

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
    }
}
