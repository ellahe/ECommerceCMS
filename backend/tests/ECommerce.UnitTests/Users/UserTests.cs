using ECommerce.Domain.Common;
using ECommerce.Domain.Users;

namespace ECommerce.UnitTests.Users;

public class UserTests
{
    [Fact]
    public void Create_valid_user_is_active()
    {
        var user = User.Create(Guid.NewGuid(), "Alice@example.com", "Alice");

        Assert.Equal(UserStatus.Active, user.Status);
        Assert.Equal("alice@example.com", user.Email.Value);
        Assert.Equal("Alice", user.Name);
    }

    [Fact]
    public void Create_user_normalizes_email()
    {
        var user = User.Create(Guid.NewGuid(), "  ALICE@Example.Com  ", "Alice");
        Assert.Equal("alice@example.com", user.Email.Value);
    }

    [Fact]
    public void Create_user_with_empty_id_throws()
    {
        var ex = Assert.Throws<DomainException>(() => User.Create(Guid.Empty, "a@b.com", "Alice"));
        Assert.Contains("User ID is required", ex.Message);
    }

    [Fact]
    public void Create_user_with_invalid_email_throws()
    {
        var ex = Assert.Throws<DomainException>(() => User.Create(Guid.NewGuid(), "not-an-email", "Alice"));
        Assert.Contains("valid email address", ex.Message);
    }

    [Fact]
    public void Create_user_with_blank_email_throws()
    {
        var ex = Assert.Throws<DomainException>(() => User.Create(Guid.NewGuid(), "   ", "Alice"));
        Assert.Contains("Email is required", ex.Message);
    }

    [Fact]
    public void Create_user_with_blank_name_throws()
    {
        var ex = Assert.Throws<DomainException>(() => User.Create(Guid.NewGuid(), "a@b.com", "   "));
        Assert.Contains("User name is required", ex.Message);
    }

    [Fact]
    public void Change_email_normalizes_and_validates()
    {
        var user = User.Create(Guid.NewGuid(), "a@b.com", "Alice");
        user.ChangeEmail("BOB@Example.Com");
        Assert.Equal("bob@example.com", user.Email.Value);
    }

    [Fact]
    public void Change_email_invalid_throws()
    {
        var user = User.Create(Guid.NewGuid(), "a@b.com", "Alice");
        var ex = Assert.Throws<DomainException>(() => user.ChangeEmail("bad-email"));
        Assert.Contains("valid email address", ex.Message);
    }

    [Fact]
    public void Activate_and_deactivate_work()
    {
        var user = User.Create(Guid.NewGuid(), "a@b.com", "Alice");
        user.Deactivate();
        Assert.Equal(UserStatus.Inactive, user.Status);
        user.Activate();
        Assert.Equal(UserStatus.Active, user.Status);
    }

    [Fact]
    public void Activate_already_active_user_throws()
    {
        var user = User.Create(Guid.NewGuid(), "a@b.com", "Alice");
        var ex = Assert.Throws<DomainException>(() => user.Activate());
        Assert.Contains("already active", ex.Message);
    }

    [Fact]
    public void Deactivate_already_inactive_user_throws()
    {
        var user = User.Create(Guid.NewGuid(), "a@b.com", "Alice");
        user.Deactivate();
        var ex = Assert.Throws<DomainException>(() => user.Deactivate());
        Assert.Contains("already inactive", ex.Message);
    }
}
