using System.IO;
using System.Security.Claims;
using ECommerce.API.Middleware;
using ECommerce.Application.CurrentUser;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.UnitTests.Tenancy;

public class TenantResolutionMiddlewareTests : IDisposable
{
    private readonly ECommerceDbContext _dbContext;
    private readonly TenantContext _tenantContext;
    private readonly TenantResolutionMiddleware _middleware;
    private readonly string _dbPath;

    public TenantResolutionMiddlewareTests()
    {
        _tenantContext = new TenantContext();
        _dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_test_{Guid.NewGuid():N}.db");
        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseSqlite($"DataSource={_dbPath}")
            .Options;
        _dbContext = new ECommerceDbContext(options, _tenantContext);
        _dbContext.Database.EnsureCreated();

        _middleware = new TenantResolutionMiddleware(inner => Task.CompletedTask);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
        try { File.Delete(_dbPath); } catch { }
    }

    private Tenant CreateTenant(Guid id, string name, TenantStatus status = TenantStatus.Active)
    {
        var tenant = Tenant.Create(id, name);
        if (status == TenantStatus.Inactive)
        {
            tenant.Deactivate();
        }
        _dbContext.Tenants.Add(tenant);
        _dbContext.SaveChanges();
        return tenant;
    }

    private User CreateUser(Guid id, string email, string name, UserStatus status = UserStatus.Active)
    {
        var user = User.Create(id, email, name);
        if (status == UserStatus.Inactive)
        {
            user.Deactivate();
        }
        _dbContext.Users.Add(user);
        _dbContext.SaveChanges();
        return user;
    }

    private Membership CreateMembership(Guid userId, Guid tenantId, MembershipStatus status = MembershipStatus.Active)
    {
        var user = _dbContext.Users.Find(userId)!;
        var tenant = _dbContext.Tenants.Find(tenantId)!;
        _tenantContext.SetTenant(tenantId);
        var membership = Membership.Create(user, tenant);
        if (status == MembershipStatus.Inactive)
        {
            membership.Deactivate();
        }
        _dbContext.Memberships.Add(membership);
        _dbContext.SaveChanges();
        _tenantContext.ClearTenant();
        return membership;
    }

    private static HttpContext CreateHttpContext(Guid? userId, string? email = null, string? tenantClaim = null, string? tenantHeader = null)
    {
        var claims = new List<Claim>();
        if (userId.HasValue)
        {
            claims.Add(new Claim(ClaimTypes.NameIdentifier, userId.Value.ToString()));
        }
        if (!string.IsNullOrEmpty(email))
        {
            claims.Add(new Claim(ClaimTypes.Email, email));
        }
        if (!string.IsNullOrEmpty(tenantClaim))
        {
            claims.Add(new Claim("tenant", tenantClaim));
        }

        var context = new DefaultHttpContext
        {
            User = new ClaimsPrincipal(new ClaimsIdentity(claims, "TestAuth"))
        };

        if (!string.IsNullOrEmpty(tenantHeader))
        {
            context.Request.Headers["X-Tenant-Id"] = tenantHeader;
        }

        return context;
    }

    private static ICurrentUser CreateCurrentUser(bool isAuthenticated, Guid? userId = null, string? email = null)
    {
        return new TestCurrentUser(isAuthenticated, userId, email);
    }

    private static bool HasTenant(TenantContext context) => context.TenantId.HasValue;

    [Fact]
    public async Task Resolves_valid_tenant_for_authenticated_user_with_active_membership()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenant.Id, MembershipStatus.Active);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.True(HasTenant(_tenantContext));
        Assert.Equal(tenant.Id, _tenantContext.TenantId);
    }

    [Fact]
    public async Task Resolves_tenant_from_header_when_no_claim()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenant.Id, MembershipStatus.Active);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantHeader: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.True(HasTenant(_tenantContext));
        Assert.Equal(tenant.Id, _tenantContext.TenantId);
    }

    [Fact]
    public async Task Rejects_non_existent_tenant()
    {
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        var nonExistentTenantId = Guid.NewGuid();

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: nonExistentTenantId.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status404NotFound, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_inactive_tenant()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Inactive Tenant", TenantStatus.Inactive);
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_missing_membership()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_inactive_membership()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenant.Id, MembershipStatus.Inactive);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_cross_tenant_access_by_header()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenantA.Id, MembershipStatus.Active);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantHeader: tenantB.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Does_not_set_tenant_context_when_validation_fails()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Null(_tenantContext.TenantId);
    }

    [Fact]
    public async Task Does_not_require_tenant_context_for_public_endpoints()
    {
        var httpContext = CreateHttpContext(null);
        var currentUser = CreateCurrentUser(false);

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status200OK, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_tenant_header_when_user_unauthenticated()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");

        var httpContext = CreateHttpContext(null, tenantHeader: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(false);

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status401Unauthorized, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_inactive_user_with_active_membership()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice", UserStatus.Active);
        CreateMembership(user.Id, tenant.Id, MembershipStatus.Active);
        // Deactivate the user after creating the membership (domain rules prevent
        // creating memberships for inactive users).
        user.Deactivate();
        _dbContext.SaveChanges();

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_missing_user()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var missingUserId = Guid.NewGuid();

        var httpContext = CreateHttpContext(missingUserId, "alice@example.com", tenantClaim: tenant.Id.ToString());
        var currentUser = CreateCurrentUser(true, missingUserId, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status401Unauthorized, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_conflicting_tenant_claim_and_header()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenantA.Id, MembershipStatus.Active);
        CreateMembership(user.Id, tenantB.Id, MembershipStatus.Active);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenantA.Id.ToString(), tenantHeader: tenantB.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    [Fact]
    public async Task Rejects_tenant_claim_when_user_not_member_of_that_tenant()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");
        CreateMembership(user.Id, tenantA.Id, MembershipStatus.Active);

        var httpContext = CreateHttpContext(user.Id, "alice@example.com", tenantClaim: tenantB.Id.ToString());
        var currentUser = CreateCurrentUser(true, user.Id, "alice@example.com");

        await _middleware.InvokeAsync(httpContext, currentUser, _tenantContext, _dbContext);

        Assert.False(HasTenant(_tenantContext));
        Assert.Equal(StatusCodes.Status403Forbidden, httpContext.Response.StatusCode);
    }

    private sealed class TestCurrentUser : ICurrentUser
    {
        private readonly bool _isAuthenticated;
        private readonly Guid? _userId;
        private readonly string? _email;

        public TestCurrentUser(bool isAuthenticated, Guid? userId, string? email)
        {
            _isAuthenticated = isAuthenticated;
            _userId = userId;
            _email = email;
        }

        public Guid? UserId => _isAuthenticated ? _userId : null;
        public string? Email => _email;
        public IReadOnlyList<string> Permissions => new List<string>();
        public bool IsAuthenticated => _isAuthenticated;
    }
}
