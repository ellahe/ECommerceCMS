using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.IdentityModel.Tokens;

namespace ECommerce.IntegrationTests.Auth;

public class JwtValidationTests : IDisposable
{
    private const string ValidIssuer = "https://localhost:5000";
    private const string ValidAudience = "https://localhost:5000";
    private const string ValidKey = "test-signing-key-that-is-at-least-32-chars-long";

    private readonly string? _originalIssuer;
    private readonly string? _originalAudience;
    private readonly string? _originalKey;

    public JwtValidationTests()
    {
        _originalIssuer = Environment.GetEnvironmentVariable("Authentication__Jwt__Issuer");
        _originalAudience = Environment.GetEnvironmentVariable("Authentication__Jwt__Audience");
        _originalKey = Environment.GetEnvironmentVariable("Authentication__Jwt__Key");
    }

    public void Dispose()
    {
        if (_originalIssuer != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", _originalIssuer);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", null);

        if (_originalAudience != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", _originalAudience);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", null);

        if (_originalKey != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Key", _originalKey);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Key", null);
    }

    [Fact]
    public async Task Missing_signing_key_prevents_application_startup()
    {
        UnsetJwtEnvVars();
        SetJwtEnvVars(issuer: ValidIssuer, audience: ValidAudience, key: null);

        using var factory = new WebApplicationFactory<Program>();

        var exception = await Assert.ThrowsAnyAsync<Exception>(() => factory.CreateClient().GetAsync("/api/test/identity"));
        Assert.Contains("signing key", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Missing_issuer_prevents_application_startup()
    {
        UnsetJwtEnvVars();
        SetJwtEnvVars(issuer: null, audience: ValidAudience, key: ValidKey);

        using var factory = new WebApplicationFactory<Program>();

        var exception = await Assert.ThrowsAnyAsync<Exception>(() => factory.CreateClient().GetAsync("/api/test/identity"));
        Assert.Contains("issuer", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Missing_audience_prevents_application_startup()
    {
        UnsetJwtEnvVars();
        SetJwtEnvVars(issuer: ValidIssuer, audience: null, key: ValidKey);

        using var factory = new WebApplicationFactory<Program>();

        var exception = await Assert.ThrowsAnyAsync<Exception>(() => factory.CreateClient().GetAsync("/api/test/identity"));
        Assert.Contains("audience", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Valid_jwt_is_accepted()
    {
        SetJwtEnvVars(issuer: ValidIssuer, audience: ValidAudience, key: ValidKey);

        using var factory = new WebApplicationFactory<Program>();
        var client = factory.CreateClient();

        var token = CreateJwtToken(Guid.NewGuid(), ValidKey, ValidIssuer, ValidAudience, expiresInMinutes: 60);
        client.DefaultRequestHeaders.Add("Authorization", $"Bearer {token}");

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Invalid_signature_is_rejected()
    {
        SetJwtEnvVars(issuer: ValidIssuer, audience: ValidAudience, key: ValidKey);

        using var factory = new WebApplicationFactory<Program>();
        var client = factory.CreateClient();

        var token = CreateJwtToken(Guid.NewGuid(), "wrong-key-that-is-at-least-32-chars-long!", ValidIssuer, ValidAudience, expiresInMinutes: 60);
        client.DefaultRequestHeaders.Add("Authorization", $"Bearer {token}");

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Expired_jwt_is_rejected()
    {
        SetJwtEnvVars(issuer: ValidIssuer, audience: ValidAudience, key: ValidKey);

        using var factory = new WebApplicationFactory<Program>();
        var client = factory.CreateClient();

        var token = CreateJwtToken(Guid.NewGuid(), ValidKey, ValidIssuer, ValidAudience, expiresInMinutes: -60);
        client.DefaultRequestHeaders.Add("Authorization", $"Bearer {token}");

        var response = await client.GetAsync("/api/test/identity");
        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private static void SetJwtEnvVars(string? issuer, string? audience, string? key)
    {
        if (issuer != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", issuer);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", null);

        if (audience != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", audience);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", null);

        if (key != null)
            Environment.SetEnvironmentVariable("Authentication__Jwt__Key", key);
        else
            Environment.SetEnvironmentVariable("Authentication__Jwt__Key", null);
    }

    private static void UnsetJwtEnvVars()
    {
        Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", null);
        Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", null);
        Environment.SetEnvironmentVariable("Authentication__Jwt__Key", null);
    }

    private static string CreateJwtToken(Guid userId, string key, string issuer, string audience, int expiresInMinutes)
    {
        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Email, $"{userId}@example.com"),
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresInMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
