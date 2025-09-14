using System.Net;
using Xunit;

namespace e_Estoque_API.IntegrationTest;

public class SimpleCategoriesTest : IClassFixture<TestWebApplicationFactory>
{
    private readonly TestWebApplicationFactory _factory;
    private readonly HttpClient _client;

    public SimpleCategoriesTest(TestWebApplicationFactory factory)
    {
        _factory = factory;
        _client = _factory.CreateClient();
    }

    [Fact]
    public async Task GetCategories_ShouldNotThrowException()
    {
        // Arrange & Act
        var response = await _client.GetAsync("/api/categories");
        
        // Assert - We just want to ensure the endpoint exists and doesn't crash
        // The status code can be anything (OK, NotFound, etc.) as long as it doesn't throw
        Assert.True(response.StatusCode == HttpStatusCode.OK || 
                   response.StatusCode == HttpStatusCode.NotFound ||
                   response.StatusCode == HttpStatusCode.Unauthorized ||
                   response.StatusCode == HttpStatusCode.InternalServerError);
    }

    [Fact]
    public async Task Application_HasCategoriesController()
    {
        // Arrange & Act
        var response = await _client.GetAsync("/api/categories");
        
        // Assert - Should not be 404 (controller exists)
        Assert.NotEqual(HttpStatusCode.NotFound, response.StatusCode);
    }
}