using Microsoft.AspNetCore.Mvc.Testing;

namespace ECommerce.IntegrationTests;

public class ApiFoundationTests : IClassFixture<WebApplicationFactory<Program>>
{
    static ApiFoundationTests()
    {
        Environment.SetEnvironmentVariable("Authentication__Jwt__Issuer", "https://localhost:5000");
        Environment.SetEnvironmentVariable("Authentication__Jwt__Audience", "https://localhost:5000");
        Environment.SetEnvironmentVariable("Authentication__Jwt__Key", "test-signing-key-that-is-at-least-32-chars-long");
    }

    public ApiFoundationTests(WebApplicationFactory<Program> factory)
    {
        Factory = factory;
    }

    private WebApplicationFactory<Program> Factory { get; }

    [Fact]
    public async Task Openapi_endpoint_returns_success_in_development()
    {
        using var client = Factory.CreateClient();
        var response = await client.GetAsync("/openapi/v1.json");
        response.EnsureSuccessStatusCode();
    }
}
