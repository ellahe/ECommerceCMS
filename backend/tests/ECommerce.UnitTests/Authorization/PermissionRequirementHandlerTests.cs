using System.Security.Claims;
using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
using Microsoft.AspNetCore.Authorization;
using Moq;

namespace ECommerce.UnitTests.Authorization;

public class PermissionRequirementHandlerTests
{
    private readonly Mock<IPermissionService> _mockPermissionService;
    private readonly PermissionRequirementHandler _handler;

    public PermissionRequirementHandlerTests()
    {
        _mockPermissionService = new Mock<IPermissionService>();
        _handler = new PermissionRequirementHandler(_mockPermissionService.Object);
    }

    [Fact]
    public async Task HandleRequirementAsync_Succeeds_WhenUserHasPermission()
    {
        var requirement = new PermissionRequirement("products.read");
        _mockPermissionService.Setup(s => s.HasPermissionAsync("products.read", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        var context = new AuthorizationHandlerContext([requirement], new ClaimsPrincipal(), null);

        await _handler.HandleAsync(context);

        Assert.True(context.HasSucceeded);
    }

    [Fact]
    public async Task HandleRequirementAsync_Fails_WhenUserLacksPermission()
    {
        var requirement = new PermissionRequirement("products.write");
        _mockPermissionService.Setup(s => s.HasPermissionAsync("products.write", It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var context = new AuthorizationHandlerContext([requirement], new ClaimsPrincipal(), null);

        await _handler.HandleAsync(context);

        Assert.False(context.HasSucceeded);
    }

    [Fact]
    public async Task HandleRequirementAsync_HandlesMultipleRequirements_AllMustSucceed()
    {
        var requirement1 = new PermissionRequirement("products.read");
        var requirement2 = new PermissionRequirement("orders.read");

        // Both return true - should succeed
        _mockPermissionService.Setup(s => s.HasPermissionAsync("products.read", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        _mockPermissionService.Setup(s => s.HasPermissionAsync("orders.read", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        var context = new AuthorizationHandlerContext([requirement1, requirement2], new ClaimsPrincipal(), null);

        await _handler.HandleAsync(context);

        _mockPermissionService.Verify(s => s.HasPermissionAsync("products.read", It.IsAny<CancellationToken>()), Times.Once);
        _mockPermissionService.Verify(s => s.HasPermissionAsync("orders.read", It.IsAny<CancellationToken>()), Times.Once);

        // All requirements must succeed (AND logic)
        Assert.True(context.HasSucceeded);
    }

    [Fact]
    public async Task HandleRequirementAsync_HandlesMultipleRequirements_FailsIfAnyFails()
    {
        var requirement1 = new PermissionRequirement("products.read");
        var requirement2 = new PermissionRequirement("orders.read");

        // One true, one false - should fail (AND logic)
        _mockPermissionService.Setup(s => s.HasPermissionAsync("products.read", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        _mockPermissionService.Setup(s => s.HasPermissionAsync("orders.read", It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var context = new AuthorizationHandlerContext([requirement1, requirement2], new ClaimsPrincipal(), null);

        await _handler.HandleAsync(context);

        _mockPermissionService.Verify(s => s.HasPermissionAsync("products.read", It.IsAny<CancellationToken>()), Times.Once);
        _mockPermissionService.Verify(s => s.HasPermissionAsync("orders.read", It.IsAny<CancellationToken>()), Times.Once);

        // All requirements must succeed - one failure causes overall failure
        Assert.False(context.HasSucceeded);
    }
}