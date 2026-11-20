using Microsoft.AspNetCore.Mvc.Testing;

namespace ECommerce.IntegrationTests;

public class ApiFoundationTests : IClassFixture<WebApplicationFactory<Program>>
{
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
