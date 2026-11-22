using System.Security.Claims;
using ECommerce.Application.CurrentUser;
using ECommerce.Infrastructure.Services.CurrentUser;
using Microsoft.AspNetCore.Http;

using CurrentUserImpl = ECommerce.Infrastructure.Services.CurrentUser.CurrentUser;

namespace ECommerce.UnitTests.CurrentUser;

public class CurrentUserTests
{
    [Fact]
    public void Resolves_user_id_from_validated_claims()
    {
        var userId = Guid.NewGuid();
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                    new Claim(ClaimTypes.Email, "alice@example.com")
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.True(currentUser.IsAuthenticated);
        Assert.Equal(userId, currentUser.UserId);
        Assert.Equal("alice@example.com", currentUser.Email);
    }

    [Fact]
    public void Resolves_user_id_from_sub_claim()
    {
        var userId = Guid.NewGuid();
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim("sub", userId.ToString())
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.True(currentUser.IsAuthenticated);
        Assert.Equal(userId, currentUser.UserId);
    }

    [Fact]
    public void Returns_null_identity_for_unauthenticated_requests()
    {
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity())
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.False(currentUser.IsAuthenticated);
        Assert.Null(currentUser.UserId);
        Assert.Null(currentUser.Email);
        Assert.Empty(currentUser.Permissions);
    }

    [Fact]
    public void Handles_missing_http_context_safely()
    {
        var accessor = new HttpContextAccessor { HttpContext = null! };
        var currentUser = new CurrentUserImpl(accessor);

        Assert.False(currentUser.IsAuthenticated);
        Assert.Null(currentUser.UserId);
        Assert.Null(currentUser.Email);
        Assert.Empty(currentUser.Permissions);
    }

    [Fact]
    public void Handles_malformed_user_id_claim_safely()
    {
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, "not-a-guid")
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.False(currentUser.IsAuthenticated);
        Assert.Null(currentUser.UserId);
    }

    [Fact]
    public void Authenticated_identity_without_user_id_claim_is_not_authenticated()
    {
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Email, "alice@example.com")
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.False(currentUser.IsAuthenticated);
        Assert.Null(currentUser.UserId);
        Assert.Equal("alice@example.com", currentUser.Email);
        Assert.Empty(currentUser.Permissions);
    }

    [Fact]
    public void Resolves_permissions_from_role_claims()
    {
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString()),
                    new Claim(ClaimTypes.Role, "products.write"),
                    new Claim(ClaimTypes.Role, "products.read"),
                    new Claim(ClaimTypes.Role, "products.write")
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.True(currentUser.IsAuthenticated);
        Assert.Contains("products.write", currentUser.Permissions);
        Assert.Contains("products.read", currentUser.Permissions);
        Assert.Equal(2, currentUser.Permissions.Count);
    }

    [Fact]
    public void Resolves_permissions_from_permission_claims()
    {
        var accessor = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString()),
                    new Claim("permission", "orders.read"),
                    new Claim("permission", "orders.write")
                }, "TestAuth"))
            }
        };

        var currentUser = new CurrentUserImpl(accessor);

        Assert.True(currentUser.IsAuthenticated);
        Assert.Contains("orders.read", currentUser.Permissions);
        Assert.Contains("orders.write", currentUser.Permissions);
    }
}
